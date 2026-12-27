// Checks the BUILT site (the out/ folder) for launch checklist D3 and D4, without a network: every public page has exactly one
// canonical tag naming its own address on the production domain (https, no www, no preview host), and the home page has exactly
// one ld+json script, an Organization or LocalBusiness for that domain, with no review or rating markup and no address unless the
// site itself shows that address. Run `npm run build` first. Prints one PASS or FAIL line per page type, then a total.
// Usage: node scripts/check-built-search.mjs [outDir]
// Exit code: 0 all passed, 1 a check failed, 2 the build or the settings could not be read.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { canonicalLinks, jsonLdScripts, noindexReasons, normalizePath, parseSitemap } from "./check-search.mjs";

const typesOf = (node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]);
const isBusiness = (node) => typesOf(node).some((type) => type === "Organization" || type === "LocalBusiness");
const objects = (data) => (Array.isArray(data) ? data : [data]).flatMap((node) => (node !== null && typeof node === "object" ? [node, ...(Array.isArray(node["@graph"]) ? node["@graph"] : [])] : []));
const RATING_KEYS = new Set(["aggregateRating", "review", "reviews", "reviewRating", "reviewCount", "ratingValue", "ratingCount", "bestRating", "worstRating"]);
const RATING_TYPES = new Set(["Review", "AggregateRating", "Rating"]);
const hasRatingOrReview = (value) =>
  Array.isArray(value)
    ? value.some(hasRatingOrReview)
    : value !== null && typeof value === "object" && (typesOf(value).some((type) => RATING_TYPES.has(type)) || Object.entries(value).some(([key, inner]) => RATING_KEYS.has(key) || hasRatingOrReview(inner)));

/** The page without its script elements, so text a script repeats (like the ld+json) does not count as shown. A scan, not a regex. */
function withoutScripts(html) {
  const lower = html.toLowerCase();
  let out = "";
  let at = 0;
  for (;;) {
    const open = lower.indexOf("<script", at);
    if (open < 0) return out + html.slice(at);
    const close = lower.indexOf("</script", open);
    out += html.slice(at, open);
    if (close < 0) return out;
    const end = lower.indexOf(">", close);
    if (end < 0) return out;
    at = end + 1;
  }
}

/** The URL path a built html file is served at: index.html is "/", about.html is "/about", a/b.html is "/a/b". */
export function pathOfHtml(outDir, file) {
  const rel = relative(outDir, file).split(sep).join("/").replace(/\.html$/, "");
  return rel === "index" ? "/" : `/${rel.replace(/\/index$/, "")}`;
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "_next" ? [] : htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

/** The page type a path belongs to in the report: each top-level page is its own type, and every /designs/<item> is "design page". */
export const pageType = (path) => (/^\/designs\/[^/]+$/.test(path) ? "design page" : /^\/blocks(\/|$)/.test(path) ? "showcase (/blocks, left out of a production build)" : path);

/**
 * Judges a built site. `siteUrl` is the production origin, `address` the address lines the site shows (or null), `sitemapXml`
 * the built sitemap. `pages` is a Map of path to html. Returns { types: Map<type, { count, problems }>, problems }.
 */
export function checkBuilt({ siteUrl, address, sitemapXml, pages }) {
  const origin = siteUrl.replace(/\/+$/, "");
  const host = new URL(origin).hostname;
  const types = new Map();
  const note = (path, problem) => {
    const entry = types.get(pageType(path));
    entry.problems.push(`${path}: ${problem}`);
  };
  const general = [];
  if (new URL(origin).protocol !== "https:") general.push(`the site address ${origin} is not https`);
  if (host.startsWith("www.")) general.push(`the site address ${origin} has www`);
  const listed = parseSitemap(sitemapXml).map((loc) => {
    try {
      const url = new URL(loc);
      return url.origin === origin ? normalizePath(url.pathname) : null;
    } catch {
      return null;
    }
  });
  const offSite = listed.filter((p) => p === null).length;
  if (offSite > 0) general.push(`the sitemap lists ${offSite} address(es) not on ${origin}`);
  const publicPaths = new Set(listed.filter((p) => p !== null));
  for (const path of publicPaths) {
    if (!pages.has(path)) general.push(`the sitemap lists ${path}, which is not in the build`);
  }
  for (const [path, html] of pages) {
    const type = pageType(path);
    if (!types.has(type)) types.set(type, { count: 0, problems: [] });
    types.get(type).count += 1;
    const isPublic = publicPaths.has(path);
    const canonicals = canonicalLinks(html);
    if (isPublic) {
      if (canonicals.length !== 1) note(path, `has ${canonicals.length} canonical tags; it needs exactly one`);
      else if (canonicals[0] !== `${origin}${path}` && !(path === "/" && canonicals[0] === origin)) note(path, `canonical is ${canonicals[0] === "" ? "(empty)" : canonicals[0]}, not ${origin}${path}`);
      for (const reason of noindexReasons(new Headers(), html)) note(path, `a public page is noindex (${reason})`);
    } else {
      if (noindexReasons(new Headers(), html).length === 0) note(path, "is built but not in the sitemap, and is not noindex");
      if (canonicals.length > 1) note(path, `has ${canonicals.length} canonical tags`);
      else if (canonicals.length === 1 && !canonicals[0].startsWith(`${origin}/`) && canonicals[0] !== origin) note(path, `canonical ${canonicals[0]} is not on ${origin}`);
    }
    const scripts = jsonLdScripts(html);
    if (path === "/") {
      if (scripts.length !== 1) {
        note(path, `has ${scripts.length} ld+json scripts; it needs exactly one`);
        continue;
      }
      let data;
      try {
        data = JSON.parse(scripts[0]);
      } catch {
        note(path, "the ld+json is not valid JSON");
        continue;
      }
      const node = objects(data).find(isBusiness);
      if (node === undefined) note(path, "the ld+json is not an Organization or LocalBusiness");
      else {
        if (typeof node.name !== "string" || node.name.trim() === "") note(path, "the ld+json has no name");
        if (typeof node.url !== "string" || node.url.replace(/\/+$/, "") !== origin) note(path, `the ld+json url is ${JSON.stringify(node.url ?? null)}, not ${origin}`);
        const withAddress = objects(data).filter((n) => n.address !== undefined);
        if (withAddress.length > 0 && address === null) note(path, "the ld+json has an address, but the site shows none");
        if (withAddress.length > 0 && address !== null) {
          const shown = withoutScripts(html);
          if (!address.every((lineText) => typeof lineText === "string" && shown.includes(lineText))) note(path, "the home page does not show every address line");
          const lines = address.join(" ");
          for (const { address: a } of withAddress) {
            const parts = [a?.streetAddress, a?.addressLocality, a?.addressRegion, a?.postalCode];
            if (parts.some((part) => typeof part !== "string" || !lines.includes(part))) note(path, "the ld+json address does not match the address the site shows");
          }
        }
      }
      if (hasRatingOrReview(data)) note(path, "the ld+json has a rating or review (aggregateRating or review)");
    } else {
      for (const script of scripts) {
        try {
          const data = JSON.parse(script);
          if (objects(data).some(isBusiness)) note(path, "repeats the Organization data; it belongs on the home page only");
          if (hasRatingOrReview(data)) note(path, "has a rating or review (aggregateRating or review)");
        } catch {
          note(path, "has ld+json that is not valid JSON");
        }
      }
    }
  }
  if (!pages.has("/")) general.push("the build has no home page");
  return { types, general, problems: general.length + [...types.values()].reduce((sum, t) => sum + t.problems.length, 0) };
}

/** Reads out/ into the arguments checkBuilt wants. */
export function readBuild(outDir, siteUrl, address) {
  const pages = new Map();
  for (const file of htmlFiles(outDir)) pages.set(pathOfHtml(outDir, file), readFileSync(file, "utf8"));
  return { siteUrl, address, sitemapXml: readFileSync(join(outDir, "sitemap.xml"), "utf8"), pages };
}

export async function main(argv, { log = console.log, error = console.error, root = process.cwd() } = {}) {
  const outDir = resolve(root, argv[0] ?? "out");
  if (!existsSync(join(outDir, "index.html")) || !existsSync(join(outDir, "sitemap.xml"))) {
    error(`No built site in ${outDir}. Run "npm run build" first.`);
    return 2;
  }
  let siteUrl;
  let address = null;
  try {
    const { siteConfig } = await import(pathToFileURL(join(root, "site.config.ts")).href);
    siteUrl = siteConfig?.domain?.url;
    if (typeof siteUrl !== "string") throw new Error("site.config.ts has no domain.url");
    const business = JSON.parse(readFileSync(join(root, "src/content/business.json"), "utf8"));
    if (Array.isArray(business.address) && business.address.length > 0) address = business.address;
  } catch (err) {
    error(`Cannot read the site settings: ${err?.message ?? err}`);
    return 2;
  }
  const result = checkBuilt(readBuild(outDir, siteUrl, address));
  for (const text of result.general) log(`FAIL ${text}`);
  const rows = [...result.types.entries()].sort(([a], [b]) => (a === "/" ? -1 : b === "/" ? 1 : a < b ? -1 : 1));
  for (const [type, { count, problems }] of rows) {
    const label = `${type} (${count} ${count === 1 ? "page" : "pages"})`;
    log(problems.length === 0 ? `PASS ${label}` : `FAIL ${label}: ${problems.slice(0, 5).join("; ")}${problems.length > 5 ? `; and ${problems.length - 5} more` : ""}`);
  }
  log(result.problems === 0 ? `all pages passed against ${siteUrl}` : `${result.problems} problem(s) against ${siteUrl}`);
  return result.problems === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2));
}
