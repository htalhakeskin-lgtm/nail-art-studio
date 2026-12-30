import { expect, type Page, test } from "@playwright/test";

/**
 * The site's own motion (plan §11.7, K-45). The shared layer (press, rings, calm mode, no-JS) is
 * covered by interaction.spec.ts.
 */

const opacity = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((node) => getComputedStyle(node).opacity);

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("sections wait until they are seen and end fully visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    const list = 'section[aria-labelledby="hizmetler-ozet"] [data-stagger] > li';
    expect(await opacity(page, list)).toBe("0");
    await page.locator(list).first().scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);
    await expect.poll(() => opacity(page, list)).toBe("1");
  });

  test("the nail is painted step by step while the process scrolls past", async ({ page }) => {
    await page.goto("/");
    const scene = page.locator(".scene");
    await expect(scene).toHaveAttribute("data-step", "0");
    for (const [index, step] of (await page.locator("[data-scene-step]").all()).entries()) {
      await step.evaluate((node) => {
        node.scrollIntoView({ block: "center", behavior: "instant" });
      });
      await expect(scene).toHaveAttribute("data-step", String(index));
    }
  });
});

test("reduced motion: nothing keeps moving, everything is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "calm");
  await page.mouse.wheel(0, 1500);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.getAnimations().filter((animation) => animation.playState === "running").length,
      ),
    )
    .toBe(0);
  await expect(page.getByRole("region", { name: "Hizmetler" })).toHaveCSS("opacity", "1");
});
