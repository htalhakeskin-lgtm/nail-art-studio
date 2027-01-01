import { createHash, randomBytes } from "node:crypto";

import { expect, type Page, test } from "@playwright/test";
import { Pool } from "pg";

import { ADMIN_STATE } from "./session";

/**
 * D-15 (REQ-027…032): waiting list, verified review, gift card, group visit, guides, the
 * announcement and "remember me on this device". Rows written here carry the E2E name.
 */
const E2E_NAME = "E2E Katılım";

async function withDb<T>(run: (pool: Pool) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    return await run(pool);
  } finally {
    await pool.end();
  }
}

/** The spam guard rejects forms sent within 1.5 s; a person needs longer than that. */
async function waitLikeAPerson(page: Page) {
  await page.waitForFunction(
    () =>
      Date.now() -
        Number(document.querySelector<HTMLInputElement>('[name="formStartedAt"]')?.value) >
      1600,
  );
}

/** First Tuesday at least a week ahead (the studio is open on Tuesdays). */
function aTuesday(): string {
  const date = new Date(Date.now() + 7 * 86_400_000);
  while (date.getUTCDay() !== 2) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

test.describe("guides (REQ-031)", () => {
  test("a visitor finds a guide, reads it and can book from it", async ({ page }) => {
    await page.goto("/rehber");
    await page.getByRole("link", { name: /Kalıcı oje daha uzun dayansın/ }).click();
    await expect(page).toHaveURL(/\/rehber\/kalici-oje-bakimi$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("evde bakım");
    await expect(page.getByText(/dk okuma/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Hizmeti inceleyin" })).toHaveAttribute(
      "href",
      "/hizmetler/kalici-oje",
    );
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemas.some((text) => text.includes('"Article"'))).toBe(true);
  });

  test("BR-RHB-001: a draft is not in the list, the sitemap or at its address", async ({
    page,
    request,
  }) => {
    await page.goto("/rehber");
    await expect(page.getByText("Yaz tatilinde tırnak bakımı")).toHaveCount(0);
    expect(await (await request.get("/sitemap.xml")).text()).not.toContain("yaz-tatilinde");
    await page.goto("/rehber/yaz-tatilinde-tirnak-bakimi");
    await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Yaz tatilinde");
  });

  test("the service page points to its guide", async ({ page }) => {
    await page.goto("/hizmetler/kalici-oje");
    await page.getByRole("link", { name: /Kalıcı oje daha uzun dayansın/ }).click();
    await expect(page).toHaveURL(/\/rehber\/kalici-oje-bakimi$/);
  });
});

test.describe("gift card preview and remembered details", () => {
  test("the card is drawn while it is written (REQ-029)", async ({ page }) => {
    await page.goto("/hediye-karti");
    await page.getByLabel("Kime", { exact: true }).fill("Ece");
    await page.getByLabel("Kart mesajı").fill("Bir saat yalnızca sana.");
    await page.getByText("Gece", { exact: true }).click();
    const card = page.locator("form").getByText("Ece", { exact: true });
    await expect(card).toBeVisible();
    await expect(page.getByText(/₺/)).toHaveCount(0);
  });

  test("REQ-032: nothing is stored without the tick; ticked details come back and can go", async ({
    page,
  }) => {
    const saved = () => page.evaluate(() => localStorage.getItem("bilgilerim"));
    await page.goto("/grup-randevusu");
    await page.getByLabel("Adınız").fill("Deniz Örnek");
    // Left incomplete on purpose: the form is not sent, so no row is written.
    await page.getByRole("button", { name: "Grup için yer isteyin" }).click();
    await expect(page.locator("[aria-invalid=true]").first()).toBeVisible();
    expect(await saved()).toBeNull();

    await page.getByLabel(/Bilgilerimi bu cihazda hatırla/).check();
    await page.getByRole("button", { name: "Grup için yer isteyin" }).click();
    await expect.poll(saved).toContain("Deniz Örnek");

    await page.goto("/hediye-karti");
    await expect(page.getByLabel("Adınız")).toHaveValue("Deniz Örnek");
    await page.getByRole("button", { name: "Kayıtlı bilgilerimi sil" }).click();
    expect(await saved()).toBeNull();
  });
});

test.describe("requests that write data", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(({ isMobile }) => isMobile, "writes shared data: the desktop project runs it");

  const clean = () =>
    withDb(async (pool) => {
      const like = `${E2E_NAME}%`;
      await pool.query(
        "delete from testimonials where appointment_id in (select id from appointments where customer_name like $1)",
        [like],
      );
      for (const [table, column] of [
        ["leads", "name"],
        ["waitlist_entries", "customer_name"],
        ["appointments", "customer_name"],
      ] as const) {
        const ids = `select id::text from ${table} where ${column} like $1`;
        await pool.query(`delete from demo_outbox where related_id in (${ids})`, [like]);
        await pool.query(`delete from consent_records where subject_ref in (${ids})`, [like]);
        await pool.query(`delete from ${table} where ${column} like $1`, [like]);
      }
    });
  test.beforeAll(async () => {
    await clean();
    await withDb((pool) => pool.query("delete from action_rate_limits"));
  });
  test.afterAll(clean);

  test("REQ-029: a gift card and a group request get a number", async ({ page }) => {
    await page.goto("/hediye-karti");
    await page.getByLabel("Kime", { exact: true }).fill("Ece");
    await page.getByLabel("Kimden", { exact: true }).fill("Burak");
    await page.getByLabel("Adınız").fill(E2E_NAME);
    await page.getByRole("textbox", { name: "Telefon" }).fill("0532 000 77 01");
    await waitLikeAPerson(page);
    await page.getByRole("button", { name: "Kartı isteyin" }).click();
    await expect(page).toHaveURL(/tesekkurler\?kod=TLP-\d{4}-\d{4}$/);

    await page.goto("/grup-randevusu");
    await page.getByRole("button", { name: "Bir kişi artır" }).click();
    await expect(page.getByLabel("Kaç kişisiniz?")).toHaveValue("5");
    await page.getByLabel("Adınız").fill(E2E_NAME);
    await page.getByRole("textbox", { name: "Telefon" }).fill("0532 000 77 01");
    await waitLikeAPerson(page);
    await page.getByRole("button", { name: "Grup için yer isteyin" }).click();
    await expect(page).toHaveURL(/tesekkurler\?kod=TLP-\d{4}-\d{4}$/);
  });

  test("REQ-027: a visitor waits for a day", async ({ page }) => {
    await page.goto(`/bekleme-listesi?hizmet=kalici-oje&tarih=${aTuesday()}`);
    await expect(page.getByLabel("Hangi gün")).toHaveValue(aTuesday());
    await page.getByText("Akşam", { exact: false }).first().click();
    await page.getByLabel("Adınız").fill(E2E_NAME);
    await page.getByLabel("WhatsApp numaranız").fill("0532 000 77 02");
    await waitLikeAPerson(page);
    await page.getByRole("button", { name: "Sıraya yazıl" }).click();
    await expect(page.getByRole("heading", { name: "Sıradasınız" })).toBeFocused();
  });

  test("REQ-028: a completed appointment's link takes one review", async ({ page }) => {
    const token = randomBytes(32).toString("base64url");
    await withDb((pool) =>
      pool.query(
        `insert into appointments (id, code, staff_id, service_id, starts_at, ends_at, blocked_until,
           status, customer_name, customer_phone, source, manage_token_hash, manage_token_expires_at)
         select gen_random_uuid(), $1, (select id from staff limit 1),
           (select id from services where slug = 'kalici-oje'),
           now() - interval '400 days', now() - interval '399 days 23 hours',
           now() - interval '399 days 23 hours', 'completed', $2, '+905320007703', 'online', $3,
           now() + interval '5 days'`,
        [
          `E2E-${randomBytes(3).toString("hex").toUpperCase()}`,
          E2E_NAME,
          createHash("sha256").update(token).digest("hex"),
        ],
      ),
    );
    await page.goto(`/randevu/yonet/${token}`);
    await page.getByLabel(/yorum/i).first().fill("Kısa ve mat istedim, tam istediğim gibi oldu.");
    await page.getByRole("checkbox", { name: /izin/ }).check();
    await waitLikeAPerson(page);
    await page.getByRole("button", { name: "Yorumu gönder" }).click();
    await expect(page.getByRole("button", { name: "Yorumu gönder" })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Yorumunuz" })).toBeVisible();
    // Hidden until the studio shows it.
    await page.goto("/");
    await expect(page.getByText("Kısa ve mat istedim, tam istediğim gibi oldu.")).toHaveCount(0);
  });

  test.describe("panel", () => {
    test.use({ storageState: ADMIN_STATE });

    test("the owner sees the wait and turns it into an appointment form", async ({ page }) => {
      await page.goto("/panel/bekleme");
      const row = page.getByRole("listitem").filter({ hasText: E2E_NAME });
      await expect(row).toBeVisible();
      await expect(row.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
        "href",
        /^https:\/\/wa\.me\/905320007702\?text=/,
      );
      await row.getByRole("link", { name: /Randevuya çevir/ }).click();
      await expect(page.getByText(`Bekleme listesinden: ${E2E_NAME}`)).toBeVisible();
      await page
        .getByRole("link", { name: /^\d{2}[:.]\d{2}/ })
        .first()
        .click();
      await expect(page.locator('input[name="name"]')).toHaveValue(E2E_NAME);
    });

    test("REQ-030: an announcement shows on the site and stays closed for the visit", async ({
      page,
    }) => {
      const text = "Cumartesi geç saate kadar açığız.";
      await page.goto("/panel/ayarlar/duyuru");
      await page.getByLabel("Duyuru metni").fill(text);
      await page.getByRole("checkbox").first().check();
      await page.getByRole("button", { name: "Kaydet" }).click();
      await expect(page.getByRole("status").first()).toBeVisible();
      try {
        await page.goto("/hakkinda");
        const bar = page.getByRole("complementary", { name: "Duyuru" });
        await expect(bar).toContainText(text);
        await bar.getByRole("button", { name: "Duyuruyu kapat" }).click();
        await expect(bar).toHaveCount(0);
        await page.goto("/sss");
        await expect(bar).toBeHidden();
      } finally {
        await page.goto("/panel/ayarlar/duyuru");
        await page.getByRole("checkbox").first().uncheck();
        await page.getByRole("button", { name: "Kaydet" }).click();
        await expect(page.getByRole("status").first()).toBeVisible();
      }
    });
  });
});
