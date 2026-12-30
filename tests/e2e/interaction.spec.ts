import { expect, type Page, test } from "@playwright/test";

import { publicRoutes } from "./routes";

/**
 * Every control answers when it is used (21-hareket §4, HR-02); nothing travels for who asked
 * for calm. A component needs no code of its own, so a control fails here only when a class such
 * as `transition-colors` has pushed the press aside: use `.press` instead.
 */
const findMute = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        'button, summary, select, label:has(input:is([type="checkbox"], [type="radio"]))',
      ),
    ]
      .filter((el) => !/\b(scale|all)\b/.test(getComputedStyle(el).transitionProperty))
      .map((el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`),
  );

for (const path of publicRoutes)
  test(`${path}: no control without an answer`, async ({ page }) => {
    await page.goto(path);
    expect(await findMute(page)).toEqual([]);
  });

/** Counts the rings drawn while the first visible button of the page is used. */
async function ringsAfterClick(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const animate = Reflect.get(Element.prototype, "animate");
    Element.prototype.animate = function (this: Element, ...args) {
      seen.push(this.className);
      return animate.apply(this, args);
    };
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle"); // the layer comes after the page
  // On a calm device the offer bar floats over the page; it is not the control under test.
  await page.locator("header button:visible, main summary:visible").first().click();
  return page.evaluate(
    () =>
      (window as unknown as { seen: string[] }).seen.filter((name) => name === "tap-ring").length,
  );
}

test("motion on: a ring runs out from the finger and is cleaned up", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await ringsAfterClick(page)).toBe(1);
  await expect(page.locator(".tap-layer")).toHaveCount(0);
});

test("motion off on the device: no ring; the link turns it on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await ringsAfterClick(page)).toBe(0);
  await page.goto("/?hareket=acik");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
});

test("without the page's script nothing stays hidden", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/");
  const hidden = await page
    .locator("[data-reveal], [data-stagger] > *")
    .evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity === "0").length);
  expect(hidden).toBe(0);
});
