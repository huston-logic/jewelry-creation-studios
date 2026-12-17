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
- **Open:** Dependabot #15 and #16. The website records Sheet had five sandbox orders on "PayPal orders preview" and no row on the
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

1. Confirm the sandbox walk covered the cart cases (`docs/PAYMENTS.md`, "PayPal" and "Partial payments"; `docs/BOOKING.md` sections 3
   and 4): two rings paying the workshop fees only, then the PayPal request for the balance; a full payment; a gift certificate
   covering the fees; a gift certificate bought on `/gift-certificates`. Five sandbox orders are on the Sheet; "Bookings preview" was empty.
2. Done 2026-12-04: the launch PR merged (#14).
3. Cutover: the domain serves the site. Still to check from `docs/LAUNCH-CHECKLIST.md` C5 and section D: www goes to the bare domain; D3
   and D4 (canonical tags, structured data; the template's `npm run check:search` does both once it is ported); D5 to D10 are yours
   (Search Console, Bing, the Google profile). D1 and D2 passed on 2026-12-07.
4. Open: one real purchase on the live site as a guest; refund it in PayPal and note it on the Sheet. No live order yet.
5. Christian: the booking numbers in `src/content/booking.json` (11 AM to 7 PM starts, the 30-minute gap, 90 days
   ahead, his holiday dates), and his own photos to replace the stock ones (sizes in `docs/BLOCKS.md`; remove each from
   `docs/stock-photos-approved.json` as it is replaced), plus more of his story for About.
6. Tag IDs: GA4, Google Ads and the Meta Pixel in `site.config.ts`, then the privacy page's tags paragraph
   (`docs/TRACKING.md`, "Privacy page wording").
7. Decide whether choice-jewelers.com links here.
8. Optional, later: the owner's chat editor (its price tools still show totals before tax) and Cloudflare Web Analytics.
9. The SEO launch rows that need your hands or Christian's are listed in the Drive doc "Jewelry Creation Studios: SEO Checklist (client
   copy)", Launch section. In this repo: `src/content/business.json` has no `social` links and `hours` is null.
10. Template port (Grant said go, 2026-12-13), a DRAFT pull request (#18): the template through its #93 (Edit mode builds 1 to 10, Events, hide and reorder, the dark showcase, the a11y run's 13-minute cap), every new feature off. **All required checks green, a11y included** (3 shards, 917 tests, each shard under 7 minutes). Pages pixel-identical to main; payment, cart, booking and certificate files byte-identical, their tests pass. Your decisions before it can merge: (a) `fixedBrand` is now `true` here (the logo is the drawn SVG in `public/brand/` and the palette is hand-kept, so the editor refuses brand changes, as on Dylan's site; one line to undo, which then needs approved colors in `brand.json`); (b) pages other than Home load about 2.7 KB more gzipped JavaScript (no editor code); (c) on your Mac: `npm run check:search -- jewelrycreationstudios.com` (D3, D4), `npm run check:prices` (needs the git-ignored export), `npm run test:sheet` (WebKit), and a phone walk of the demo if you turn try-it on. Differences from the template: `docs/SITE-DIFFERENCES.md`.

## For the master

Earlier lines were copied to their homes on 2026-12-07 (the master, the Business Facts Sheet's "As launched" section and the 09 doc)
and moved to `docs/history/STATUS-history.md`.

## Last run: the template port brought to build 10, a11y green (2026-12-13 to 14)

Cloud session, stage 4 of the run "Edit mode build 10". Draft #18 (never merged). The template's #84 to #94 ported (every new feature off);
the a11y check fixed at its causes: this site's nine blocks, header, footer and hero slides marked for Edit mode; the template's specs read
this site's own pages; the closing and photo bands and the hero draw their light text with fixed on-dark tokens (same colors) so
`/blocks/dark` passes; `fixedBrand` true (Needs Grant 10a); the booking specs wait until the flow is live. No price, payment, calendar,
PayPal, Sheet or secret touched; no order placed; `git diff origin/main` on every payment, cart, booking and certificate path is empty.
`report:changes -- --all`: 341 shots identical but `/blocks` (the new events block). `npm run build` and `npm run build:launch` pass.

| Measure | This run |
|---|---|
| Wall-clock time | about 3 hours 15 minutes (22:00 to 01:15 UTC), beside two other stages |
| Commits | 2 plus this STATUS commit |
| Time in checks | about 1 hour 15 minutes (full shard runs on a shared machine, builds, the screenshot gate) |
| Time waiting on CI | about 20 minutes |
