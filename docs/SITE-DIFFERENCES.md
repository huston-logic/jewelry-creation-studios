# Where this site differs from the template

This site (Jewelry Creation Studios) is built from the site template. Every difference below is deliberate. A template update
must keep it, and the change that ports the update records any new one here.

## Money, booking and the catalog are this site's own

The template's payment, cart, booking, gift certificate and catalog code is not taken from a template update: its files
are byte for byte what `main` has, and their tests pass unchanged. That covers `worker/payments/`, `worker/gift-cards/`,
`worker/booking/`, `src/payments/`, `src/gift-cards/`, `src/booking/`, `src/cart/`, `src/catalog/`, the pricing, catalog,
booking and gift card settings files, the booking form, the cart and booking components, the booking and gift card emails,
`src/content/terms.ts` and `docs/apps-script/`. No price is touched. One template change reached `src/catalog/schema.ts`
(`CATALOG_FORBIDDEN_PATHS` reading `CONTACT_PATH`); it is not taken, because `CONTACT_PATH` is `/contact` here and the file
stays as it was (`src/collections/site-validate.ts` reads the list as strings).

## Edit mode's catalog and price code, off and beside the catalog's own

`editor.editMode.catalog.enabled` is `false`. The template's build changed `src/catalog/`; those files stay as they are here, and
what the editor needs from the change lives in `src/edit-mode/catalog/`:

- `scale.ts` (raising or lowering prices by a percent) and `plain-problems.ts` (the validator's sentences in plain words, with the
  sentences only this site's `src/catalog/validate.ts` writes). Prices per design keep cents (`0.01`), exact prices stay whole.
- `shown-price.ts` returns the words on the design's card (the materials range, `listPrice`), never a price of its own. Its test
  compares it with the card for every design file.
- **Marking a design "not available right now" is left out** (`available` in the template): the catalog's price data, the cart and the
  checkout here do not know the field, so a marked design could still be booked and paid for. To take a design down, archive it.

Two other parts would need a change in the payment or booking code and are left out:

- **Bookings and orders are not counted** for the monthly note (`COUNTS_SALES` in `scripts/owner-note/sources.mjs`); contacts and other
  forms are. The note says "not connected" for them, never 0.
- Certificate, booking and order routes keep this site's own code and tests (`worker/quote.ts`, `worker/forms.ts` included).

`npm run provision` and its page stay in the template's repo.

## Settings: everything new is off

`editor.enabled`, `editor.uploads.enabled`, `editor.signInLink`, `editMode.enabled`, `ai`, `bigAsks`, `tryIt`, `nudges`, `reviews`,
`catalog`, `timed.rebuild` and the three `motion` options are off in `site.config.ts` (the template ships `editMode.enabled` and
`nudges.enabled` on). `src/content/handoff.json` names no plan yet, so the owner's guide builds as a draft until Grant fills it in.

**What a production build has that it had not.** With everything off, every page looks as before the port. The build differs in three
ways: class names on two pages (Home, see "Words on this site's dark bands", and `/contact/thanks`, whose text width is now the token of
the same size), the script and style files, and one new public file, `/_timed.json` (the days on which a page would change by itself; none here).
`public/_headers` also has the template's rule for `/brand/*.svg`.

**The timer for things that end on a date is not wired here.** The template's 15-minute timer (`scheduled` in `worker/contact.ts`) also
asks for a new build (`runTimed` in `worker/timed.ts`); on this site it is as it was before the port, because it finishes payments and
removes booking holds. So before `timed.rebuild` is ever turned on here, the timer must be wired in a reviewed change of its own.

## Brand: `fixedBrand` is `true`

The colors are this site's gold palette (STYLE-GUIDE section 2), the logo is the drawn mark in `public/brand/` (never
redrawn), and the header and footer draw it from those files. So the palette (`src/app/palette.css`) and the fonts
(`src/lib/fonts.ts`) are the site's own code, `npm run sync:config` does not write or compare them (it still requires every
`--hl-*` color), and the site editor refuses every brand change (colors, fonts, logo) with the one message in
`src/settings/brand-fixed.ts`. The file contents are what `brand.json` held, so nothing renders differently. The Edit mode
specs read `fixedBrand` from `site.config.ts` and test that refusal. Setting it back to `false` would need the header and footer
logo links marked for Edit mode (`logoMark`), approved colors written in `brand.json`, and the Style specs run against them.

The template used to hard-code `--color-ink: #29332d` in `globals.css`; this site already reads `--hl-ink` there
(`--color-ink: var(--hl-ink)`, brand ink `#111111`) and keeps it, so every page renders as before. The template's own fix (the
same line in `hl.css`) therefore changes nothing here. Taking the old template value would have turned every black heading and
button dark green.

## Menu: `fixedMenu` is `false`

The header and footer draw their links from each page file's `menu` entry (`getMenu` in `src/lib/pages.ts`), the same as the
template, so the editor may change a page's menu name. `src/content/nav.ts` holds only the menu button's word. The header
already lists six pages, the most the editor allows (`MAX_HEADER_LINKS`), so a new page made in Edit mode goes in no menu until
one is taken out; the specs choose that from the site's page files (`MENU_ROOM`).

## Words on this site's dark bands

The class names on those three blocks changed (`text-white` to `text-on-dark`, `text-tint` to `text-on-dark-2`, `border-white/30` to `border-on-dark/30`), so a production build's HTML differs from `main` in those class names on the pages that use them; the colors and every pixel are the same.

`on-dark` and `on-dark-2` (`--hl-on-dark` `#ffffff`, `--hl-on-dark-2` `#edebe6` in `hl.css`) are the colors of words and lines
on the closing band, the photo band and the hero. They are fixed like `dark`, `paper` and `mist`, and hold the values the light
palette's `white` and `tint` had there, so no page looks different; a dark palette can no longer turn them dark on dark
(`/blocks/dark` scans every block under one).

## Fonts test, number fields

`src/brand/fonts.test.ts` checks the committed `src/lib/fonts.ts` against this site's `brand.json` choice, not the template's
default fonts. `NumberField` in `src/blocks/schema.ts` has the optional `decimals` (the catalog's prices in cents); a template
update must keep it.

## Pages

- **Header, menu and footer** are this site's own (`src/components/site/`), not the template's `HeaderNav` and footer. The footer
  marks the business name, address lines, phone and email for Edit mode (`docMark`, `field`); a build without markers draws the
  phone label as one string, as before. The header draws the logo as fixed art, so there is no name text to tap there.
- **Hero**: the Home hero crossfade runs by itself with a pause button, and the `feature` block opens and drifts with CSS
  view timelines. These are the two motion exceptions in AGENTS.md "Motion rules"; add no others.
- **Blocks showcase**: besides `/blocks`, `/blocks/dark`, `/blocks/sections` and the catalog item pages, `/blocks/booking-services`
  shows the booking block with its services; all are removed from a production build.
- **The cart** `/cart` is a noindex code page.

- **The search data** on Home holds the address and the phone number, never opening hours or days off (`src/lib/organization-jsonld.ts`
  is this site's own; the template's adds the hours of a staffed location).

## This site's own blocks

Their labels are plain owner words, and `questions` says it answers the FAQ job (`serves`). `tests/a11y/taps/words-sweep-site.spec.ts` taps
every live page of this site and fails on a word an owner would not know.

The nine blocks in `src/site-blocks/` (closing-photo, facts-row, feature, image-tiles, photo-band, questions,
slideshow-hero, statement, step-columns) mark every text field, button label and photo for Edit mode (`field()`); a build with
Edit mode off draws exactly what it did. Where a mark needs a box the page does not have (a photo that fills its section), the
helper `src/site-blocks/MarkedPhoto.tsx` draws the box only in a build that carries marks. The hero keeps each later slide's mark
on an empty hidden box until the photo is fetched. The `feature` block's paragraphs are `{ text }` objects, the same as the
template's Prose block, and the page files hold them in that shape. The decorative number under the feature photo and the phone
photo of the hero slides set `editInPlace: false` (words and a picture the page draws where they cannot be tapped); `ImageField`
takes `editInPlace` for that, a small addition to `src/blocks/schema.ts` and `src/edit-mode/fields.ts`.
Each slide of the hero is a box with the image mark around its picture (the box takes the slide class), only in a build that carries marks.

## Editor tests read the template's own files

The editor's tests read `worker/editor/fixtures/template/` (the template's seed pages, settings and example items), never
this site's pages, so they do not follow this site's words. When the template's seed files change, copy them there. The browser
specs (`tests/a11y/`) run the owner rig over this site's own pages and settings, so they find the headline, a button, the second
section, the other page and the menu room from the page files (`edit-sheet-support.ts`).

## An owner's change never fails a check (the template's build 13, part A)

The template's pull requests #149 to #152 and the split of its page scans are in (docs/PROCESS.md rule 21). What is this site's own:

- **The booking code is frozen, and it already takes a form of a test's own** (`form` and `cartMax` in `BookingOptions`), so the template's same
  change to it is not taken. The booking, gift certificate and PayPal tests bring this site's booking form as it was in December 2026
  (`worker/fixtures/booking-form.json`): the template's asks for an email and a phone, this one for either.
- **`bookingIsOpen`** is in `src/blocks/region-heading.ts`, not in `src/booking/`; `BookingBlock.tsx` keeps its own line with the same rule.
- **A section's name** also counts the gold last words of the Home hero's headline (`titleAccent`), because the screen reader hears both as one.
- **The words of the booking terms** on `/book` and `/questions` are compared with `src/content/terms.ts` (which the emails use). A developer who changes
  one and not the other is stopped. An owner is not: on a `change/` branch and in the busy owner's copies the test reads the snapshot's pages.
  After an owner rewords the terms, the next developer branch fails until `terms.ts` says the same.
- **This site must book from the cart** (`src/booking/cart-mode.test.ts` reads the live `booking.json`, for an owner too): only the `cart` key makes
  `/book` take money.
- **Every new sender takes `fromEmail`** (put this back after each template update): an email's From is `config.fromEmail ?? siteEmail`, because Resend
  sends only for the site's own domain (`contact.sendFromEmail`). The template's senders use `siteEmail`. `worker/editor/stopped-email.ts` and `worker/payments/finish.ts` are two.
- **The browser specs run on `tests/site-snapshot/`**, all but the page scan. A developer who changes the booking form, prices, catalog settings or
  any page runs `npm run snapshot:site` in the same change, or the cart, booking and gift certificate specs test the old content. `npm run check:snapshot`
  (in `check:fast` and the required `check`) fails until they have, while the editor is off.
- **`src/lib/fixtures/two-pieces.json`** holds two designs with their prices, for the tests of the card and the design page. Every design file is
  still compared with its card (`src/edit-mode/catalog/shown-price.test.ts`, on the rule's short list: it asks for no price).
- **The busy owner** touches no design, price or price table here: `editor.editMode.catalog.enabled` is off, so it never tries. It takes away a booking
  question that no group needs (the group is the email or phone one). "Mark unavailable" is not on the list of what an owner can do.
- **The timer:** `scheduled` in `worker/index.ts` goes through the template's `scheduledTick`; with the editor off there is only the 15-minute timer,
  and it runs the payment and booking jobs as before.

## CI

The a11y job runs in three shards (`a11y shard N of 3`) with an `a11y` aggregate job that is the required check. The
Playwright cap in `playwright.config.ts` (`globalTimeout`) is 13 minutes per shard and CI uses three workers, which leaves two
minutes inside the shard job's 15 minute limit. The busy owner's page scans do not follow an `a11y` shard here, as they do in the
template: on GitHub each shard's own tests take 9 to 12 of the job's 15 minutes, and on pull request 30's first two runs a scan was cut off
for time after the third shard, then after the first and the second. Both copies are scanned in the required `check` job instead, right
after the busy owner's checks, with the Google Chrome that GitHub's machines carry (`worker/editor/busy-owner.test.ts`; `copiesToScan` in
`scripts/test-a11y.mjs` returns none). A fourth shard would also do it, but that is a workflow file. The preview server (`scripts/preview.mjs`) compresses each file once.

**More time for three browser specs.** `edit-mode-catalog.spec.ts` (6 of its 9 tests), `try-it-catalog.spec.ts` (2 of its 4) and
`edit-mode-sections.spec.ts` (its one long test) call `test.slow()`, which the template's do not: 90 seconds in place of 30. The first
two scan `/blocks` with axe twice or more in one test, and that page is longer here because it also shows this site's own sections. The
third walks through sections, a new page, a publish and an undo in one test. Only the time allowed changed, no assertion.
