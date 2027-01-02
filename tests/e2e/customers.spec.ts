import { expect, test } from "@playwright/test";

import { ADMIN_STATE } from "./session";

// D-16 (REQ-033, SCR-116, SCR-117): who came, how often, and the last eight weeks in numbers.
// Reads the demo data only; nothing is written, so both devices can run side by side.
test.use({ storageState: ADMIN_STATE });

test("a customer is found by name and booked again without typing", async ({ page }) => {
  await page.goto("/panel/musteriler");
  const cards = page.locator('main a[href^="/panel/musteriler/"]');
  const name = (await cards.first().locator("span span").first().innerText()).trim();

  const search = page.getByRole("searchbox", { name: "Ad ya da telefonla ara" });
  await search.fill(name);
  await search.press("Enter");
  await expect(page).toHaveURL(/ara=/);
  await expect(page.getByRole("status").filter({ hasText: "kişi" })).toContainText(name);
  await cards.filter({ hasText: name }).first().click();

  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Randevuları" })).toBeVisible();
  // The address carries an appointment id, never the phone (BR-MST-001).
  expect(new URL(page.url()).pathname).toMatch(/^\/panel\/musteriler\/[0-9a-f-]{36}$/);

  await page.getByRole("link", { name: "Yeni randevu" }).click();
  await expect(page.getByText(`Müşteri: ${name}`)).toBeVisible();
  await page
    .getByRole("link", { name: /Kalıcı oje/ })
    .first()
    .click();
  await page.getByRole("list", { name: "Günler" }).getByRole("link").first().click();
  await page
    .getByRole("region", { name: "2. Gün ve saat" })
    .getByRole("link", { name: /^\d{2}:\d{2}$/ })
    .first()
    .click();
  await expect(page.getByRole("textbox", { name: "Müşteri adı" })).toHaveValue(name);
  await expect(page.getByRole("textbox", { name: "Telefon" })).toHaveValue(
    /^0\d{3} \d{3} \d{2} \d{2}$/,
  );
});

test("an unknown customer address answers with not found", async ({ page }) => {
  await page.goto("/panel/musteriler/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bu sayfayı bulamadık");
});

test("every chart shows its numbers as a table too", async ({ page }) => {
  await page.goto("/panel/istatistik");
  await expect(page.getByRole("heading", { level: 1, name: "İstatistik" })).toBeVisible();
  const weeks = page.getByRole("region", { name: "Haftalık tamamlanan randevu" });
  await expect(weeks.getByRole("img")).toHaveCount(8);
  await expect(weeks.getByRole("table")).toBeHidden();
  await weeks.getByText("Tablo olarak göster").click();
  await expect(weeks.getByRole("row")).toHaveCount(9);
  for (const table of ["Haftanın günleri", "Hangi hizmet, kaç randevu"])
    await expect(page.getByRole("region", { name: table })).toBeVisible();
});
