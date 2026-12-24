# Bring this site to the template's newest code, in four pull requests

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Steps use `- [ ]` boxes.

**Goal:** Everything the template (`huston-logic/site-template`, through its #148) has, in this repo, with every new feature off and nothing
changed for a visitor.

**Architecture:** Three-way merges from the template version this repo last took. The draft #18 (December 13 and 14) already did that work
through the template's #94 with every check green; its commits are reused, not redone.

**Spec:** the template's `docs/superpowers/specs/2026-12-07-template-four-design.md` and `2026-12-22-edit-mode-build-12-design.md`.

## Global constraints

- **This site is live and takes real payments. No auto-merge.** Each pull request stays open; Grant looks at its preview and merges.
- The cart, booking from the cart, PayPal, gift certificates and prices are this site's own. These paths stay byte for byte as on `main`:
  `worker/payments`, `worker/gift-cards`, `worker/booking`, `src/payments`, `src/gift-cards`, `src/booking`, `src/cart`, `src/catalog`,
  `src/content/pricing.json`, `catalog.json`, `booking.json`, `gift-cards.json`, `src/content/collections/catalog`, `docs/apps-script`.
  A part that cannot be ported without touching one of them is left out and named in the pull request.
- No account value changes in `site.config.ts` or `wrangler.jsonc`. No secret, DNS, email or money.
- Everything new is off: `editor.enabled`, uploads, Edit mode, the ask box, try-it, the quick questions, reviews, catalog editing,
  `timed.rebuild`, every `motion` option, `editor.signInLink`. The brand stays fixed (`fixedBrand: true`).

## Proof in every pull request

1. The ten pages, `/cart` and three design pages (`/designs/51591` and two more) are pixel-identical at 390 and 1440 wide.
2. `npm run check:prices`. It reads Christian's export (`incoming/airtable/`, git-ignored, customer names), which only Grant's Mac has. A cloud
   session cannot run it, so the pull request shows instead that every file it reads from the repo is byte-identical to `main`, and Grant runs it.
3. The booking, payment, gift certificate and cart tests pass.
4. The sitemap lists the same addresses as `main`.
5. `git diff main` is empty for the paths above, and shows no account value in `site.config.ts` or `wrangler.jsonc`.

## The pull requests, in merge order

- [x] **1. The four improvements (#26)** (the template's #51, #52, #54, #55), base `main`: screenshots that never differ by themselves, the contact
  address as a setting, a fixed brand, two-level page addresses.
- [x] **2. The search checks (#28)**: the work of #23 on top of 1 (`npm run check:search`, and the two `minimatch` alerts). It replaces #23.
- [x] **3. The editor and Edit mode, builds 1 to 10 (#27)**, off: the work of draft #18 on top of 1 and 2. It replaces #18.
- [x] **4. Edit mode builds 11 and 12 and the rest (#29)**, off: the template's #95 to its newest commit.

## Review focus

- A cart saved in a browser before a deploy still opens after it (the cart's storage key and shape are unchanged).
- A price on a card, a design page and in the quote email is the same figure to the cent.
- A visitor coming back from PayPal during a deploy: the confirm routes and the 15-minute timer are unchanged.
- `/contact` and `/contact/thanks` keep their addresses now that they come from a setting.
- No page carries an editor marker, script or cookie in a production build.

## Where the run stands

Started 2026-12-24 00:10 UTC as step 3 of a four-repo cloud run. All four pull requests are open and wait for Grant, who merges them in
order with "Create a merge commit" (docs/STATUS.md, Needs Grant). Nothing is left to build.
