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
- **Open:** nothing but Dependabot #31 (a new Next.js among its six: compare the pages before merging). #29 and #30 are merged, `main` (d1b4a3c)
  is green and its Workers Build succeeded: Edit mode through build 12, and a check that an owner's own change can never fail the
  checks. All of it is off, and no page changed.
- **On hold (Grant, 29 December 2026):** the port of the template's build 13 (its #156 to #168: asking for a change as a conversation, buttons,
  the menu, Format, Build it for me). When he says so, a run takes the template from its #153 on, everything off, in a pull request Grant merges.
- **From #29's text:** the website records Sheet had five sandbox orders on "PayPal orders preview" and no row on the live Submissions,
  Bookings, Gift cards or PayPal orders tabs (read 2026-12-07).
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

**After the merges of #29 and #30, if not done yet:** send one message through the contact form of the live site, put one ring in the cart and open
`/book` (no need to pay). On your Mac run `npm run check:prices` once; the cloud does not have Christian's export.

**One file for you to copy in: five accessibility jobs instead of three.** This site's browser tests have outgrown three jobs: on #30
the first one took 14 min 17 s of its 15-minute limit, and the same tests took under 9 minutes on another run, so a slow machine at
GitHub can turn any pull request red for no fault of its own. Dylan's site already runs five. The file is ready at
`docs/proposals/ci.yml.proposed` (only the count changes, in five lines; the required check `a11y` keeps its name). In your terminal,
on a new branch: `cp docs/proposals/ci.yml.proposed .github/workflows/ci.yml`, then `node .claude/hooks/selftest.mjs` (last line
"All N passed"), commit, push, open the pull request. Until then a red accessibility job that says nothing but the time gets one re-run.

**A question about the live site (found by the review of #30, not caused by it).** The "payment stuck" alert (`worker/payments/finish.ts`,
line 37) is sent From `contact.siteEmail`, christian@choiceji.com. Every other email here is sent From `contact.sendFromEmail`,
hello@jewelrycreationstudios.com, the only domain the Resend key can send for (docs/SECRETS.md). If Resend refuses the other address, Christian
is never told that a PayPal payment has been stuck for a day. Not checked against Resend. The fix is one line (`deps.config.fromEmail ?? siteEmail`
in the From) and a test; it is a payments file, so it was left out of #30. Say the word and Claude opens it as its own pull request.

**Before the editor is turned on here:** decide how the booking terms on `/book` and `/questions` stay equal to the emails. Today a developer who
rewords them on a page is stopped by a test; an owner would not be, and the next developer change would then fail until `src/content/terms.ts`
says the same.

1. Done 2026-12-10: a sandbox booking ran end to end on a preview (a "Bookings preview" row, test calendar sessions, emails).
2. Done 2026-12-04: the launch PR merged (#14).
3. Cutover, mostly done. www redirects to the bare domain (Cloudflare redirect rule, 2026-12-10). Search Console is verified under
   Christian's Google account, the sitemap is sent and indexing requested (Dec 10 to 11). Bing is imported and its sitemap read
   334 addresses. Crawler Hints and DNSSEC are on (Dec 18). An uptime monitor runs, with Grant as the only contact. Still to check
   (`docs/LAUNCH-CHECKLIST.md` D3 and D4): canonical tags and structured data. D1 and D2 passed on 2026-12-07.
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
10. Turning the editor on for Christian, later: every new feature is in the code and off once #29 is in. It needs
    accounts and secrets of its own (docs/EDITING.md) and a reviewed pull request.

## For the master

Earlier lines were copied to their homes on 2026-12-07 and moved to `docs/history/STATUS-history.md`.

- Jewelry Creation Studios has everything the template has, up to Edit mode build 12, live; all of it is switched off and no page, price, booking or payment changes. One small fault is fixed: on a phone, a swiped photo could stop off-centre.
- The newest editor (build 13) waits for the jewelry site until Grant says so.
- Suggestion for site-template: add `observability` to the `previews` block in `wrangler.jsonc`. Previews have no logging, which made
  the Dec 3 Sheet bug slow to find.

## Last run: the template's newest code, in four pull requests (2026-12-24)

Step 3 of an autonomous run over four repos, in the cloud. Plan: `docs/superpowers/plans/2026-12-24-template-port.md`.
- **Opened:** #26, #28, #27, #29, in that order, with no auto-merge. Grant merged the first three on 2026-12-27. #29 then clashed with
  Dependabot #25 in `package-lock.json` only; the lockfile was written again with npm 10 and every check is green.
- **Proof in each:** the ten pages, `/cart`, the thank-you page and three design pages pixel-identical at 390 and 1440 wide; the same 341 pages and
  334 addresses in the sitemap; payments, booking, cart, gift certificates, catalog and prices byte for byte as on `main`; no account value changed.
- **Not run here:** `npm run check:prices` (Christian's export is only on Grant's Mac). Every file it reads from the repo is unchanged.
- **Left out on purpose** (`docs/SITE-DIFFERENCES.md`): "Mark unavailable" on a piece, the timer that takes ended things down, and monthly counts of
  bookings and orders. Each would change the catalog, payment or booking code.
- **Found and fixed (#29):** on a phone, a swiped photo on a design's page could stop up to 22 pixels off-centre (on the live site since its
  first design). Two rows shared one style name.
- **Lines corrected in this file:** the open Dependabot numbers, and Needs Grant 10 (the port).
- The section this one replaces (launch checks recorded, 2026-12-19) is in `docs/history/STATUS-history.md`.

| Measure | Value |
|---|---|
| Wall-clock time | 00:10 to 04:55 UTC on 24 December, side by side with two other repos |
| Commits | in the pull requests |
| Time in checks | about 2 hours of machine time, side by side with the building |
| Time waiting on CI | about 15 minutes for each pull request |
