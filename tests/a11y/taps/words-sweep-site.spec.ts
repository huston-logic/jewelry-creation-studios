// The words sweep on this site's own pages: in the demo, on a phone, the first forty marked things and every section of
// each live page read in the same plain words as the sample page (words-sweep.spec.ts).
// A field that repeats down a list is tapped twice, not once an item: every item opens the same screen.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pageRoutes } from "../../../src/lib/routes";
import { sheet, webkitHeaders } from "../edit-sheet-support";
import { demoReady } from "./driver";
import { close, look, problems, read } from "./words-sweep-shared";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, contextOptions: { reducedMotion: "reduce" } });

const THINGS = 40;

/** Taps a thing where nothing else the owner can change lies over it: a photo behind words is tapped beside the words, as an owner would. */
async function tapThing(page: Page, thing: Locator, where: string): Promise<void> {
  await thing.scrollIntoViewIfNeeded();
  const spot = await thing.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const mine = (x: number, y: number): boolean => {
      const top = document.elementFromPoint(x, y);
      if (!top || top.closest("a, button")) return top !== null && node.contains(top);
      return node.contains(top) || (!top.closest("[data-hl-f]") && document.elementsFromPoint(x, y).includes(node));
    };
    for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.2], [0.5, 0.8], [0.9, 0.5], [0.9, 0.2], [0.9, 0.05], [0.5, 0.05]]) {
      const [x, y] = [box.left + box.width * fx, box.top + box.height * fy];
      if (x > 0 && y > 0 && x < innerWidth && y < innerHeight && mine(x, y)) return { x, y };
    }
    return null;
  });
  expect(spot, `${where}: no part of it can be tapped`).not.toBeNull();
  await page.touchscreen.tap(spot!.x, spot!.y);
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone only");
});

for (const path of pageRoutes) {
  test(`${path}: its things and its sections read in plain words`, async ({ page, browserName }) => {
    // Up to forty things and ten sections, one after another: longer than one test's 30 seconds on a slow machine.
    test.setTimeout(90_000);
    await webkitHeaders(page, browserName);
    await page.goto(`${path}?try-it`);
    await demoReady(page);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const found: string[] = [];
    const narrowed = new Set<string>();
    const see = async (where: string): Promise<void> => { found.push(...problems(where, await look(page, narrowed))); };
    const kinds = new Map<string, number>();

    const things = page.locator("main [data-hl-f][data-hl-editable]");
    let tapped = 0;
    for (let i = 0; i < (await things.count()) && tapped < THINGS; i++) {
      const thing = things.nth(i);
      if (!(await thing.isVisible())) continue;
      const where = await thing.evaluate((node) => `${node.closest("[data-block]")?.getAttribute("data-block") ?? "frame"} ${node.getAttribute("data-hl-f")}`);
      const kind = where.replace(/\d+/g, "#");
      kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
      if (kinds.get(kind)! > 2) continue;
      await tapThing(page, thing, where);
      await expect(page.locator("dialog[open]"), where).toHaveCount(1);
      await see(where);
      tapped += 1;
      await close(page);
    }
    expect(tapped).toBeGreaterThan(0);

    const sections = page.locator("main [data-hl-b]");
    const total = await sections.count();
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < total; i++) {
      const wrap = sections.nth(i);
      const type = (await wrap.getAttribute("data-block")) ?? String(i);
      // A wrapper with `display: contents` (a section that sticks or sits flush) has no box of its own: its child is tapped.
      const flat = await wrap.evaluate((node) => getComputedStyle(node).display === "contents");
      await (flat ? wrap.locator(":scope > *").first() : wrap).tap({ position: { x: 3, y: 6 } });
      await expect(sheet(page, "This part of the page"), type).toBeVisible();
      await see(type);
      const sub = (await read(page))!.sub;
      if (sub !== "") expect(sub, type).toMatch(/^\u201c.+\u201d$/);
      await page.locator("dialog[open]").getByRole("button", { name: "More", exact: true }).tap();
      await see(`${type}, More`);
      await close(page);
    }
    expect(found).toEqual([]);
  });
}

test("the home page is Home in the list of pages", async ({ page, browserName }) => {
  await webkitHeaders(page, browserName);
  await page.goto("/about?try-it");
  await demoReady(page);
  await page.locator("main [data-hl-b]").first().tap({ position: { x: 3, y: 6 } });
  const press = (name: string): Promise<void> => page.locator("dialog[open]").getByRole("button", { name, exact: true }).tap();
  await press("More");
  await press("Switch page");
  await expect(sheet(page, "Switch page")).toBeVisible();
  const names = await sheet(page, "Switch page").getByRole("button").allInnerTexts();
  expect(names.some((name) => /^Home\b/.test(name.trim()))).toBe(true);
});
