import { expect, type Page, test } from "@playwright/test";

import { ADMIN_STATE } from "./session";

/** D-14: designer (REQ-023), colours (REQ-024), finder (REQ-025) and board (REQ-026). */

const visible = (page: Page, name: string) =>
  page.getByRole("group", { name }).filter({ visible: true });
/** Phones show one tool at a time; on a wide screen everything is there. */
async function openTool(page: Page, name: "Renk" | "Desen" | "Form") {
  const tools = page.getByRole("group", { name: "Araç" });
  if (await tools.isVisible()) await tools.getByRole("button", { name }).click();
}

test.describe("designer", () => {
  test("REQ-023: every choice is in the address, undo goes back, the link opens the same hand", async ({
    page,
  }) => {
    await page.goto("/tasarla");
    const recipe = page.getByTestId("tarif");
    await expect(recipe).toContainText("Oval form, orta boy");

    await page.getByRole("button", { name: "İşaret", exact: true }).click();
    await openTool(page, "Renk");
    await visible(page, "Renk").getByRole("button", { name: "Taksi", exact: true }).click();
    await openTool(page, "Desen");
    await visible(page, "Desen").getByRole("button", { name: "Dama" }).click();
    await expect(recipe).toContainText(/İşaret: Taksi üzerine .+ dama/);

    await page.getByRole("button", { name: "Hepsi" }).click();
    await openTool(page, "Form");
    await visible(page, "Biçim").getByRole("button", { name: "Badem" }).click();
    await visible(page, "Uzunluk").getByRole("button", { name: "Kısa" }).click();
    await expect(recipe).toContainText("Badem form, kısa boy");
    await page.getByRole("button", { name: "Geri al" }).click();
    await expect(recipe).toContainText("Badem form, orta boy");

    const text = await recipe.textContent();
    await page.goto(page.url());
    await expect(page.getByTestId("tarif")).toHaveText(text ?? "");
  });

  test("a broken code opens the standard design instead of an error", async ({ page }) => {
    await page.goto("/tasarla?t=1xx-bozuk");
    await expect(page.getByTestId("tarif")).toContainText("Oval form, orta boy");
  });

  test("shuffle changes the design; WhatsApp and booking carry it", async ({ page }) => {
    await page.goto("/tasarla");
    await page.getByRole("button", { name: "Karıştır" }).click();
    await expect(page).toHaveURL(/\?t=1oo3p-/);
    const code = new URL(page.url()).searchParams.get("t") ?? "";
    const send = page.getByRole("link", { name: "WhatsApp'tan gönder" });
    await expect(send).toHaveAttribute("href", new RegExp(code)); // follows the address by a render
    const whatsapp = await send.getAttribute("href");
    const message = new URL(whatsapp ?? "").searchParams.get("text") ?? "";
    expect(message).toContain(`/tasarla?t=${code}`);
    expect(message).not.toContain("₺");

    await page.getByRole("link", { name: "Bu tasarımla randevu al" }).click();
    const own = page.getByRole("complementary", { name: "Kendi tasarımınız" });
    await expect(own).toContainText("Oval form, orta boy");
    await expect(page.getByRole("heading", { level: 2, name: "2. Gün" })).toBeVisible();
    await page.getByRole("list", { name: "Günler" }).getByRole("link").first().click();
    await page.getByRole("region", { name: "3. Saat" }).getByRole("link").first().click();
    await expect(page.locator('input[name="design"]')).toHaveValue(code);
  });
});

test("REQ-024: colour filters live in the address and the chosen colour goes to the designer", async ({
  page,
}) => {
  await page.goto("/renkler");
  await page.getByRole("button", { name: "Mavi", exact: true }).click();
  await page.getByRole("button", { name: "Mat", exact: true }).click();
  await expect(page).toHaveURL(/\/renkler\?aile=mavi&bitis=mat$/);
  await page.getByRole("button", { name: "Petrol", exact: true }).click();
  await expect(page).toHaveURL(/renk=petrol/);
  await expect(page.getByRole("region", { name: "Seçili renk" })).toContainText("Petrol");
  await page.getByRole("link", { name: "Bu renkle tasarla" }).click();
  await expect(page.getByTestId("tarif")).toContainText("mat bitiş. Tüm tırnaklar: Petrol.");
});

test.describe("finder without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("REQ-025: four answers lead to a service with its reason; an answer can be changed", async ({
    page,
  }) => {
    await page.goto("/hizmet-bul");
    await expect(page.getByText("Soru 1 / 4")).toBeVisible();
    for (const answer of [/^Kalıcı renk/, /^El$/, /^Kırılgan/, /^Vaktim var/])
      await page.getByRole("main").getByRole("link", { name: answer }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Jel güçlendirme" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Boş saatleri gör" })).toHaveAttribute(
      "href",
      "/randevu?hizmet=jel-guclendirme#adim-gun",
    );
    await page.getByRole("link", { name: /Kırılgan.*Değiştir/ }).click();
    await page.getByRole("link", { name: /^Sağlam/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Kalıcı oje" })).toBeVisible();
  });
});

test("REQ-026: the board gathers a work, a colour and a design on this device only", async ({
  page,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") sent.push(request.url());
  });
  await page.goto("/ilham-panom");
  await expect(page.getByRole("heading", { name: "Pano henüz boş" })).toBeVisible();

  await page.goto("/galeri");
  await page.getByRole("button", { name: "Panoma ekle: Kobalt french" }).click();
  await page.goto("/renkler?renk=beton");
  await page.getByRole("button", { name: "Panoma ekle: Beton" }).click();
  await page.goto("/tasarla");
  await page.getByRole("button", { name: "Panoma ekle" }).click();
  await expect(page.getByRole("button", { name: "Panomda" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("link", { name: "İlham panom, 3 kayıt" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Kobalt french" })).toBeVisible();
  const href = await page
    .getByRole("link", { name: "Panoyu WhatsApp'tan gönder" })
    .getAttribute("href");
  const message = new URL(href ?? "").searchParams.get("text") ?? "";
  expect(message).toMatch(/No\. \d{3} Kobalt french/);
  expect(message).toContain("Renkler: Beton");
  expect(message).toContain("/tasarla?t=1oo3p-");

  await page.getByRole("button", { name: "Panoyu temizle" }).click();
  await page.getByRole("button", { name: "3 kaydı sil" }).click();
  await expect(page.getByRole("heading", { name: "Pano henüz boş" })).toBeVisible();
  expect(sent).toEqual([]);
});

test.describe("panel colours", () => {
  test.use({ storageState: ADMIN_STATE });
  test("SCR-113: a hidden colour leaves the site and comes back", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "changes shared data; one project is enough");
    await page.goto("/panel/renkler");
    await page.getByRole("button", { name: "Gizle: Fuşya" }).click();
    await expect(page.getByRole("button", { name: "Göster: Fuşya" })).toBeVisible();
    await page.goto("/renkler");
    await expect(page.getByRole("button", { name: "Vişne" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Fuşya" })).toHaveCount(0);
    await page.goto("/panel/renkler");
    await page.getByRole("button", { name: "Göster: Fuşya" }).click();
    await expect(page.getByRole("button", { name: "Gizle: Fuşya" })).toBeVisible();
  });
});
