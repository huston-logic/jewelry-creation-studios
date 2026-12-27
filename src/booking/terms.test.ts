import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { bookingTerms } from "../content/terms.ts";

// The live pages, so a developer who rewords the terms in one place only is stopped. An owner may change any words on a page and must never
// be: on an owner's publish (a change/ branch) and in the busy owner's copies the snapshot's pages stand in. After an owner rewords the
// terms, the next developer branch fails here until terms.ts, which the emails use, says the same.
const forOwner = (process.env.GITHUB_HEAD_REF ?? "").startsWith("change/") || process.env.BUSY_OWNER_COPY === "1";
const live = (name: string): string => readFileSync(new URL(`../content/pages/${name}.json`, import.meta.url), "utf8");
const frozen = (name: string): string => readFileSync(new URL(`../../tests/site-snapshot/src/content/pages/${name}.json`, import.meta.url), "utf8");
const page = (name: string): string => JSON.stringify(JSON.parse(forOwner ? frozen(name) : live(name)));
const escaped = JSON.stringify(bookingTerms).slice(1, -1);

describe("the booking terms on the pages are the ones in src/content/terms.ts", () => {
  for (const name of ["book", "questions"]) {
    test(`${name}.json has the terms word for word`, () => {
      assert.ok(page(name).includes(escaped), `${name}.json does not hold bookingTerms exactly`);
    });
  }
});
