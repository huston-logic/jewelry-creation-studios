# Status: Jewelry Creation Studios

Business priorities live in the Google Doc "00 Huston Logic: Source of Truth"; this file is the repo's status.
How sites are built: `docs/PROCESS.md`. Rules for keeping this file: CLAUDE.md, "Status and source of truth", and the
caps in `docs/PROCESS.md` (max 150 lines; current state, Needs Grant, For the master and the last run only). Earlier
runs, unchanged: `docs/history/STATUS-history.md`.

## Current state

- **Site:** jewelrycreationstudios.com, a client site of Christian Watts (Choice Jewelers), made from
  `huston-logic/site-template`. Repo `huston-logic/jewelry-creation-studios`, "Protect main" ruleset active, auto-merge allowed.
- **Built:** ten pages in the approved "Final 1 · Gallery" design (`docs/STYLE-GUIDE.md`), plus `/cart`. Words:
  `incoming/copy-deck.md`; voice `docs/VOICE-GUIDE.md`. This site's own blocks are in `src/site-blocks/`.
- **Merged:** final prices, cart and booking from the cart with partial payment (PRs #12, #13), and the launch PR (#14, 2026-12-04).
- **In `main` since the launch PR:**
  - Prices to the cent: every amount in `src/content/pricing.json` equals Christian's export; `npm run check:prices`
    proves it, except the three entry prices in `docs/catalog-price-overrides.json` (`docs/catalog-import.md`).
  - Final wording everywhere; `npm run check:placeholders` passes. The stock photos stay for launch, listed in
    `docs/stock-photos-approved.json`.
  - Booking on Christian's Google Calendar (a test calendar for previews), PayPal payments, gift certificate sales and
    redemption at booking, the booking block on `/book` and the gift card block on `/gift-certificates`.
  - The pay step and the emails say the payment goes to Christian Tyler Designs, the name on the statement.
  - The final logo in the header (the mark alone on phones), footer, favicon, sharing image and gift certificate.
- **Live:** jewelrycreationstudios.com serves `main`: `/site-version.json` named commit 76fc821, built 2026-12-05 06:07 UTC (read
  2026-12-07). That day `/robots.txt` allowed every crawler and named the sitemap, and the sitemap listed 334 addresses (10 pages and
  324 designs), all on the bare https domain. A merge into `main` deploys through Workers Builds.
- **Open:** Dependabot #15 and #16 (pull requests; the two security alerts are fixed in the 2026-12-19 PR). The website records Sheet had five sandbox orders on "PayPal orders preview" and no row on the
  live Submissions, Bookings, Gift cards or PayPal orders tabs (read 2026-12-07).
- **Google rating:** 4.9 and 90 reviews (Choice Jewelers'), on Home; update `src/content/google-rating.json`. Never in structured data.
- **Tags:** GA4, Google Ads and Meta have no IDs, so none load; the privacy page says the site uses no outside analytics.
- **Catalog:** 324 designs from Christian's export, each with its carat weight. The raw export stays in
  `choice-jewelers-catalog/` (git-ignored; it holds customer names); the copy the price check reads is in `incoming/airtable/`.

## Done by Grant (Nov 30 to Dec 3)

- Cloudflare zone active and the nameservers switched; Workers Builds connected.
- Resend domain verified; DMARC at p=none.
- Turnstile set up, with its secret.
- The Sheet's tabs and header rows, and the new Apps Script deployment.
- Christian's calendar shared with the service account.
- PayPal apps (live and sandbox) and every secret: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`,
  `GOOGLE_SERVICE_ACCOUNT_KEY` (live and preview), the Sheet secrets, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`.

## Needs Grant

In order. Every step here is an account, a secret, DNS, money or a decision, so it is yours.

1. Done 2026-12-10: a sandbox booking ran end to end on a preview (a "Bookings preview" row, test calendar sessions, emails).
2. Done 2026-12-04: the launch PR merged (#14).
3. Cutover, mostly done. www redirects to the bare domain (Cloudflare redirect rule, 2026-12-10). Search Console is verified under
   Christian's Google account, the sitemap is sent and indexing requested (Dec 10 to 11). Bing is imported and its sitemap read
   334 addresses. Crawler Hints and DNSSEC are on (Dec 18). An uptime monitor runs, with Grant as the only contact. D1 and D2 passed on 2026-12-07; D3 and D4 passed on the build on 2026-12-19.
   Still to do once the PR is merged and deployed: `npm run check:search -- jewelrycreationstudios.com` (live, D1 to D4) and validator.schema.org on the home page.
4. Done 2026-12-10: a real booking paid with a hand-added $249 gift code plus $1.00 by PayPal; Christian confirmed the $1.00 on
   2026-12-18. Not refunded.
5. Christian: the booking numbers in `src/content/booking.json` (11 AM to 7 PM starts, the 30-minute gap, 90 days
   ahead, his holiday dates), and his own photos to replace the stock ones (sizes in `docs/BLOCKS.md`; remove each from
   `docs/stock-photos-approved.json` as it is replaced), plus more of his story for About.
6. Tag IDs: GA4, Google Ads and the Meta Pixel in `site.config.ts`, then the privacy page's tags paragraph
   (`docs/TRACKING.md`, "Privacy page wording").
7. Decide whether choice-jewelers.com links here.
8. Optional, later: the owner's chat editor (its price tools still show totals before tax) and Cloudflare Web Analytics.
9. The SEO launch rows that need your hands or Christian's are listed in the Drive doc "Jewelry Creation Studios: SEO Checklist (client
   copy)", Launch section. In this repo: `src/content/business.json` has no `social` links and `hours` is null.
10. Port from huston-logic/site-template when Grant says: the four improvements (2026-12-07). The search checks are ported (2026-12-19).
    This site already has the contact form fix the template is getting.

## For the master

Earlier lines were copied to their homes on 2026-12-07 and moved to `docs/history/STATUS-history.md`.

- Suggestion for site-template: add `observability` to the `previews` block in `wrangler.jsonc`. Previews have no logging, which made
  the Dec 3 Sheet bug slow to find.

## Last run: search checks and minimatch alerts (2026-12-19)

One branch, one PR, from a cloud session.
- **D3 and D4:** ported `npm run check:search` from the template, and added `npm run check:search:built` (no network, run after a build). On a
  production-like build all 14 pages and 324 designs pass: one canonical tag each, on `https://jewelrycreationstudios.com`; the home page has
  one LocalBusiness `ld+json` (name, URL, logo, description, email, phone, founder, the footer's address), no rating or review anywhere,
  no `ld+json` on any other page. Nothing on the site needed fixing.
- **Not run:** `check:search` on the live domain: this sandbox cannot resolve it (ENOTFOUND). Grant runs it once (Needs Grant 3).
- **Dependabot:** alerts 1 (high) and 4 (medium) were both `minimatch` 11.0.1, pinned by an override for dev tooling. Pinned 11.0.12 (and
  `@isaacs/nonrecursive-glob-match` 1.1.0, which it needs). `npm audit`: 0 vulnerabilities.
- Not changed: secrets, wrangler bindings, `site.config.ts` payments.

| Measure | This run |
|---|---|
| Wall-clock time | about 45 minutes to the push |
| Commits | 1 |
| Time in checks | about 3 minutes (`npm run check` once) |
| Time waiting on CI | see the PR |
