// The heading that names a section's region on the built page, for telling two sections with one name apart (sequence.ts). Not always the
// heading in the page file: a section that is closed shows other words, and one that draws nothing names no region.
import { BOOKING_BLOCK, type BookingSettings } from "../booking/schema.ts";
import { bookingWords } from "../content/booking.ts";
import { giftCardWords } from "../content/gift-cards.ts";
import { GIFT_CARD_BLOCK } from "../gift-cards/schema.ts";
import type { AnyBlockDefinition, BlockInstance } from "./schema.ts";

/** What this build knows of the sections that can show something else. Left out means the section draws nothing. */
export type RegionViews = { bookingOpen?: boolean; giftCardsOpen?: boolean; formDraws?: (id: unknown) => boolean };

/** Whether a booking section takes bookings: the same rule as BookingBlock.tsx, whose code is this site's own and stays as it is (docs/SITE-DIFFERENCES.md); if not, it shows only the closed note. */
export const bookingIsOpen = (settings: Pick<BookingSettings, "taking" | "services">): boolean => settings.taking && settings.services.length > 0;

/** A heading's words alone, whatever their case, as a screen reader compares them. A heading in two parts is one. "" for none. The hero on Home shows its title and its accent as one headline. */
function headingWords(content: Record<string, unknown>): string {
  const words = [content.heading, typeof content.titleAccent === "string" ? { title: content.title, accent: content.titleAccent } : content.title, content.headline].map((value) => (typeof value === "string" ? value : typeof value === "object" && value !== null ? Object.values(value).filter((part) => typeof part === "string").join(" ") : ""));
  return (words.find((text) => text.trim() !== "") ?? "").replace(/\*\*|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function regionHeading(block: BlockInstance, def: AnyBlockDefinition | undefined, views: RegionViews): string {
  if (def?.noRegion === true) return "";
  const either = (open: boolean | undefined, closed: string): string => (open === undefined ? "" : headingWords(open ? block.content : { heading: closed }));
  if (block.type === BOOKING_BLOCK) return either(views.bookingOpen, bookingWords.closed.heading);
  if (block.type === GIFT_CARD_BLOCK) return either(views.giftCardsOpen, giftCardWords.closedHeading);
  if (block.type === "form" && views.formDraws?.(block.content.form) !== true) return "";
  return headingWords(block.content);
}
