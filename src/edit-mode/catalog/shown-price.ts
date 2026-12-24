// The price a visitor is shown for a piece, in the words a card uses: on this site the materials range of a piece with its own
// amounts, else its base range, else "Price on request", in whole dollars (`listPrice` in components/hl/catalog-data.ts, which the
// test holds this to). One module, so the Edit-mode sheet and the Worker agree with the card. It is here, not in src/catalog,
// because src/catalog holds the live prices and the editor adds nothing to it (docs/SITE-DIFFERENCES.md).
import { formatWholeRange, materialsRange } from "../../catalog/final-price.ts";
import type { PriceItem, PricingTable } from "../../catalog/schema.ts";
import { catalogWords } from "../../content/catalog.ts";

/** The words of the price a visitor sees on a card. */
export function shownPrice(item: PriceItem, pricing: PricingTable, slug: string): string {
  const all = pricing.amounts ?? {};
  const amounts = Object.hasOwn(all, slug) ? (all[slug] ?? {}) : {};
  const materials = Object.keys(amounts).length === 0 ? null : materialsRange(amounts);
  if (materials) return formatWholeRange(materials, pricing.currency, catalogWords.to);
  return item.price === "ask" ? catalogWords.onRequest : formatWholeRange(item.price, pricing.currency, catalogWords.to);
}
