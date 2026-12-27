// Tests for scripts/check-built-search.mjs. Pure inputs and a temp folder; no network.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkBuilt, main, pageType, pathOfHtml } from "./check-built-search.mjs";

const ORIGIN = "https://example.com";
const ADDRESS = ["1 Main St", "Town, ST 12345"];
const ld = (extra = {}) => ({ "@context": "https://schema.org", "@type": "LocalBusiness", name: "Acme", url: ORIGIN, address: { "@type": "PostalAddress", streetAddress: "1 Main St", addressLocality: "Town", addressRegion: "ST", postalCode: "12345" }, ...extra });
const page = ({ canonical, data, body = "" }) => `<html><head>${canonical === undefined ? "" : `<link rel="canonical" href="${canonical}"/>`}${data === undefined ? "" : `<script type="application/ld+json">${JSON.stringify(data)}</script>`}</head><body>${body}</body></html>`;
const sitemap = (...paths) => `<urlset>${paths.map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`).join("")}</urlset>`;
const good = () =>
  new Map([
    ["/", page({ canonical: `${ORIGIN}/`, data: ld(), body: "1 Main St Town, ST 12345" })],
    ["/about", page({ canonical: `${ORIGIN}/about` })],
    ["/designs/a", page({ canonical: `${ORIGIN}/designs/a` })],
    ["/designs/b", page({ canonical: `${ORIGIN}/designs/b` })],
    ["/404", `<html><head><meta name="robots" content="noindex"/></head></html>`],
  ]);
const run = (pages, overrides = {}) => checkBuilt({ siteUrl: ORIGIN, address: ADDRESS, sitemapXml: sitemap("/", "/about", "/designs/a", "/designs/b"), pages, ...overrides });
const problemsOf = (result) => [...result.types.values()].flatMap((t) => t.problems).concat(result.general);

test("a good build passes and groups design pages", () => {
  const result = run(good());
  assert.equal(result.problems, 0);
  assert.equal(result.types.get("design page").count, 2);
});

test("page types and paths", () => {
  assert.equal(pageType("/designs/51591"), "design page");
  assert.equal(pageType("/designs"), "/designs");
  assert.equal(pathOfHtml("/o", "/o/index.html"), "/");
  assert.equal(pathOfHtml("/o", "/o/designs/a.html"), "/designs/a");
});

test("a missing, doubled, www, http or foreign canonical fails", () => {
  for (const canonical of [undefined, `https://www.example.com/about`, `http://example.com/about`, "https://preview.workers.dev/about", `${ORIGIN}/other`]) {
    const pages = good();
    pages.set("/about", page({ canonical }));
    assert.match(problemsOf(run(pages)).join("\n"), /\/about/, String(canonical));
  }
  const pages = good();
  pages.set("/about", page({ canonical: `${ORIGIN}/about` }).replace("</head>", `<link rel="canonical" href="${ORIGIN}/about"/></head>`));
  assert.match(problemsOf(run(pages)).join("\n"), /2 canonical tags/);
});

test("the home page needs exactly one ld+json, for the site, with no rating or review", () => {
  const cases = [
    [page({ canonical: `${ORIGIN}/`, body: "1 Main St Town, ST 12345" }), /0 ld\+json/],
    [page({ canonical: `${ORIGIN}/`, data: ld({ url: "https://www.example.com" }), body: "1 Main St Town, ST 12345" }), /url is/],
    [page({ canonical: `${ORIGIN}/`, data: ld({ aggregateRating: { ratingValue: 5 } }), body: "1 Main St Town, ST 12345" }), /rating or review/],
    [page({ canonical: `${ORIGIN}/`, data: ld({ review: [] }), body: "1 Main St Town, ST 12345" }), /rating or review/],
    [page({ canonical: `${ORIGIN}/`, data: { "@type": "WebSite", name: "x", url: ORIGIN }, body: "1 Main St Town, ST 12345" }), /not an Organization/],
  ];
  for (const [html, pattern] of cases) {
    const pages = good();
    pages.set("/", html);
    assert.match(problemsOf(run(pages)).join("\n"), pattern);
  }
});

test("an address in the data needs an address the site shows", () => {
  assert.match(problemsOf(run(good(), { address: null })).join("\n"), /shows none/);
  const pages = good();
  pages.set("/", page({ canonical: `${ORIGIN}/`, data: ld(), body: "no address here" }));
  assert.match(problemsOf(run(pages)).join("\n"), /does not show/);
});

test("more rating markup, a mismatched address and an unlisted indexable page fail", () => {
  let pages = good();
  pages.set("/", page({ canonical: `${ORIGIN}/`, data: ld({ review: undefined, reviewRating: { "@type": "Rating", ratingValue: 5 } }), body: "1 Main St Town, ST 12345" }));
  assert.match(problemsOf(run(pages)).join("\n"), /rating or review/);
  pages = good();
  pages.set("/", page({ canonical: `${ORIGIN}/`, data: ld({ address: { streetAddress: "1 Main St", addressLocality: "Elsewhere", addressRegion: "ST", postalCode: "12345" } }), body: "1 Main St Town, ST 12345" }));
  assert.match(problemsOf(run(pages)).join("\n"), /does not match the address/);
  pages = good();
  pages.set("/extra", page({ canonical: `${ORIGIN}/extra` }));
  assert.match(problemsOf(run(pages)).join("\n"), /\/extra: is built but not in the sitemap/);
});

test("Organization data on another page, or a rating there, fails", () => {
  const pages = good();
  pages.set("/about", page({ canonical: `${ORIGIN}/about`, data: ld() }));
  pages.set("/designs/a", page({ canonical: `${ORIGIN}/designs/a`, data: { "@type": "Product", aggregateRating: {} } }));
  const text = problemsOf(run(pages)).join("\n");
  assert.match(text, /\/about: repeats the Organization/);
  assert.match(text, /\/designs\/a: has a rating or review/);
});

test("the sitemap must list only built pages on the site", () => {
  assert.match(problemsOf(run(good(), { sitemapXml: sitemap("/", "/gone") })).join("\n"), /\/gone, which is not in the build/);
  assert.match(problemsOf(run(good(), { sitemapXml: `<urlset><url><loc>https://other.com/</loc></url></urlset>` })).join("\n"), /not on/);
});

test("main reports a missing build with exit code 2", async () => {
  const root = mkdtempSync(join(tmpdir(), "built-search-"));
  const errors = [];
  assert.equal(await main([], { root, error: (m) => errors.push(m) }), 2);
  assert.match(errors[0], /npm run build/);
});

test("main passes and fails a small build on disk", async () => {
  const root = mkdtempSync(join(tmpdir(), "built-search-"));
  mkdirSync(join(root, "out"), { recursive: true });
  mkdirSync(join(root, "src/content"), { recursive: true });
  writeFileSync(join(root, "site.config.ts"), `export const siteConfig = { domain: { url: "${ORIGIN}" } };\n`);
  writeFileSync(join(root, "package.json"), '{"type":"module"}');
  writeFileSync(join(root, "src/content/business.json"), JSON.stringify({ address: ADDRESS }));
  writeFileSync(join(root, "out/sitemap.xml"), sitemap("/", "/about"));
  writeFileSync(join(root, "out/index.html"), good().get("/"));
  writeFileSync(join(root, "out/about.html"), good().get("/about"));
  const lines = [];
  assert.equal(await main([], { root, log: (m) => lines.push(m) }), 0);
  assert.match(lines.join("\n"), /PASS \/ \(1 page\)/);
  writeFileSync(join(root, "out/about.html"), page({ canonical: "https://www.example.com/about" }));
  lines.length = 0;
  assert.equal(await main([], { root, log: (m) => lines.push(m) }), 1);
  assert.match(lines.join("\n"), /FAIL \/about/);
});
