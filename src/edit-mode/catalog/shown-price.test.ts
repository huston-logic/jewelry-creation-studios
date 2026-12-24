import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { exampleCatalog } from "../../catalog/example.ts";
import type { PriceItem, PricingTable } from "../../catalog/schema.ts";
import { itemView, listPrice, priceItemOf } from "../../components/hl/catalog-data.ts";
import { shownPrice } from "./shown-price.ts";

const read = (path: string): Record<string, unknown> => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as Record<string, unknown>;
const table = { ...exampleCatalog.pricing, amounts: {} } as PricingTable;
const item = (over: Partial<PriceItem> = {}): PriceItem => ({ price: { low: 1200, high: 1800 }, options: ["metal"], perPerson: false, ...over });

describe("shownPrice", () => {
  test("a range reads as low to high, one figure as itself, never as an estimate", () => {
    assert.equal(shownPrice(item(), table, "ring"), "$1,200 to $1,800");
    assert.equal(shownPrice(item({ price: { low: 249, high: 249 } }), table, "ring"), "$249");
  });
  test("a price on request says so", () => assert.equal(shownPrice(item({ price: "ask" }), table, "ring"), "Price on request"));
  test("a piece with amounts shows its materials range, whatever its base price", () => {
    assert.equal(shownPrice(item({ price: { low: 249, high: 249 } }), { ...table, amounts: { ring: { metal: { silver: 189.4, gold: 1765.2 } } } }, "ring"), "$189 to $1,766");
  });
  test("every piece on the site and every example shows the words its card shows", () => {
    const pricing = read("../../content/pricing.json") as unknown as PricingTable;
    const folder = new URL("../../content/collections/catalog/", import.meta.url);
    const files = readdirSync(folder).filter((name) => name.endsWith(".json"));
    assert.ok(files.length > 100, String(files.length));
    for (const name of files) {
      const slug = name.slice(0, -5);
      const view = itemView({ kind: "catalog", slug, status: "live", data: read(`../../content/collections/catalog/${name}`) });
      assert.equal(shownPrice(priceItemOf(view), pricing, slug), listPrice(view, pricing), slug);
    }
    for (const example of exampleCatalog.items) {
      const view = itemView(example);
      assert.equal(shownPrice(priceItemOf(view), exampleCatalog.pricing, example.slug), listPrice(view, exampleCatalog.pricing), example.slug);
    }
  });
});
