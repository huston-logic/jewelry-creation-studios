// What both words sweeps share (words-sweep.spec.ts on the sample page, words-sweep-site.spec.ts on this site's own pages):
// the two lists of words an owner may read, how an open screen is read, and what is wrong with one.
import { expect, type Page } from "@playwright/test";
import { registry } from "../../../src/blocks/definitions";
import type { Fields } from "../../../src/blocks/schema";
import { JOBS } from "../../../src/edit-mode/jobs";
import { OWNER_WORDS } from "../../../src/edit-mode/owner-words";

/** The editor's own words: its screens and its buttons. A new one is added here, where a review sees it. */
const EDITOR_WORDS = new Set([
  "Done", "Bold", "Cancel", "Ask", "More", "Back", "Close", "Quick changes", "Shorten it for me",
  "More things you can do", "Everything else",
  "Choose a photo", "Add photos", "Choose what shows", "Describe it", "Pick from your files",
  "Move up", "Move down", "Hide", "Remove", "Give it a last day", "Change the last day", "Next", "Save", "Take back", "Put them back in order", "How this part looks", "Change the address",
  "Section", "Catalog", "Make this bigger", "Top of every page", "Bottom of every page", "Part of the design", "Switch page", "New", "Files", "Style", "Business", "How it looks", "Go to this page", "Send this to Huston Logic", "Item in this list", "Phone, email and address", "Social media links", "Towns and areas you serve", "How your site sounds", "Make the page", "Logo",
  "Change its name in the menu", "Name in the menu", "Add a part to this page",
  "A day off or different hours", "Same as the day above", "Closed", "Open different hours", "Closed or different hours", "Save", "Change", "Take it down", "Show until",
]);
/** Buttons that carry a word of the list, or the owner's own words. */
const PATTERNS = [/^Menu link: \S/, /^Where it goes: \S/, /^(?:Add an? |New |Take out this )(.+)$/, /^(.+) \u201c.+\u201d$/, /^This card's link$/];
/** The one place that shows a design by its title: there the titles are the choices. */
export const PICKER = "Add a section";
/** The designs one section has: there the designs' names are the choices. */
const DESIGNS = "How this part looks";

/** What New can add, as the jobs file words it. */
const ADDS = JOBS.flatMap((job) => (job.adds === undefined ? [] : [job.adds]));
const words = new Set([...OWNER_WORDS, ...EDITOR_WORDS, ...ADDS]);
const lower = new Set(OWNER_WORDS.map((word) => word.toLowerCase()));
export const known = (name: string): boolean =>
  words.has(name) || PATTERNS.some((pattern) => { const found = pattern.exec(name); return !!found && (found[1] === undefined || lower.has(found[1].toLowerCase())); });

export const labelsOf = (fields: Fields): string[] =>
  Object.values(fields).flatMap((field) => {
    const inside = field.kind === "list" ? field.of : field;
    return [field.label, ...(field.kind === "list" && "label" in inside ? [inside.label] : []), ...(inside.kind === "object" ? labelsOf(inside.fields) : [])];
  });
/** What only the people who build the site read: block titles and field labels, apart from those that are plain words too. */
export const OURS = [...new Set(registry.flatMap((def) => [def.title, ...labelsOf(def.fields)]))].filter((name) => typeof name === "string" && !words.has(name) && !lower.has(name.toLowerCase()));

export interface Surface { title: string; sub: string; buttons: string[]; wrapped: string[]; texts: string[] }
/** The open card or sheet as an owner reads it. */
export const read = (page: Page): Promise<Surface | null> =>
  page.evaluate(() => {
    const root = document.getElementById("hl-edit-host")?.shadowRoot;
    const open = [...(root?.querySelectorAll("dialog[open]") ?? [])].pop();
    if (!root || !open) return null;
    const line = (node: Element | null | undefined): string => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
    const shown = (node: Element): boolean => node.getClientRects().length > 0;
    const buttons = [...open.querySelectorAll("button")].filter(shown);
    // A sample ask is a sentence to send, not a label: it may take two lines.
    const wrapped = buttons.filter((b) => !b.hasAttribute("data-sample")).filter((b) => {
      const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const tops = [...range.getClientRects()].map((r) => r.top);
        if (tops.length > 0 && Math.max(...tops) - Math.min(...tops) > 8) return true;
      }
      return false;
    });
    const texts: string[] = [];
    const walker = document.createTreeWalker(open, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const at = walker.currentNode.parentElement!;
      const text = (walker.currentNode.textContent ?? "").replace(/\s+/g, " ").trim();
      if (text !== "" && shown(at) && !at.closest("[contenteditable]")) texts.push(text);
    }
    const labelled = root.getElementById(open.getAttribute("aria-labelledby") ?? "");
    return { title: line(labelled), sub: line(open.querySelector(".ssub")), buttons: buttons.map((b) => b.getAttribute("aria-label") ?? line(b)), wrapped: wrapped.map(line), texts };
  });

/**
 * The open screen at 390 wide, and at 320 the buttons that take two lines there. A caller that reads many screens may pass
 * `narrowed`: a screen with the same title and buttons as one already read at 320 is not made narrow again.
 */
export async function look(page: Page, narrowed?: Set<string>): Promise<Surface | null> {
  const wide = await read(page);
  const same = wide && JSON.stringify([wide.title, wide.buttons]);
  if (narrowed && same && narrowed.has(same)) return wide;
  await page.setViewportSize({ width: 320, height: 844 });
  const narrow = await read(page);
  await page.setViewportSize({ width: 390, height: 844 });
  if (same) narrowed?.add(same);
  return wide && { ...wide, wrapped: [...wide.wrapped, ...(narrow?.wrapped ?? []).map((name) => `${name} (at 320)`)] };
}

/** What is wrong with one screen, in words that say where it is. */
export function problems(where: string, s: Surface | null): string[] {
  if (!s) return [`${where}: nothing opened`];
  const out: string[] = [];
  if (!known(s.title)) out.push(`${where}: the title "${s.title}" is on neither list`);
  if (s.title !== "Switch page" && s.title !== "Files" && s.title !== DESIGNS) for (const b of s.buttons) if (!known(b)) out.push(`${where}, ${s.title}: the button "${b}" is on neither list`);
  for (const b of s.wrapped) out.push(`${where}, ${s.title}: the button "${b}" takes two lines`);
  // A title of ours is found alone, or after "in", "after" or a colon: inside a sentence its words are plain English.
  for (const text of s.texts) for (const name of OURS) if (text === name || new RegExp(`(?:: |, in |^in |after |^About )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.?$`, "i").test(text)) out.push(`${where}, ${s.title}: "${text}" shows our own name "${name}"`);
  return out;
}

export const close = async (page: Page): Promise<void> => {
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
};
