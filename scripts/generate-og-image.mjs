/**
 * Renders the default share image (1200 × 630) with the site's own fonts and a hero photo:
 * public/og-varsayilan.jpg, the og:image / twitter:image of every page without its own
 * (src/lib/seo.ts, 09-seo §2). Needs a running build: `pnpm build && pnpm start`, then
 * `node scripts/generate-og-image.mjs [baseUrl]`.
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const home = await (await fetch(base)).text();
const css = [...home.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]);

// next/font puts its variables on <html>: carry the same class over.
const fontClass = /<html[^>]*class="([^"]*)"/.exec(home)?.[1] ?? "";
const html = `<!doctype html><html lang="tr" class="${fontClass}"><head><meta charset="utf-8">
${css.map((href) => `<link rel="stylesheet" href="${base}${href}">`).join("")}
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #f5f6f7; }
  .wrap { display: grid; grid-template-columns: 1fr 520px; height: 630px; }
  .text { display: flex; flex-direction: column; justify-content: space-between;
    padding: 64px 40px 60px 64px; color: #11141c; }
  .eyebrow { font-weight: 700; font-size: 26px; }
  .eyebrow b { color: #1748e0; }
  h1 { font-family: var(--font-display); font-weight: 800; font-size: 118px; line-height: 0.92;
    letter-spacing: -0.035em; margin: 0; }
  p { font-size: 27px; line-height: 1.4; margin: 0; color: #4c5361; }
  img { width: 520px; height: 630px; object-fit: cover; object-position: 50% 70%; display: block; }
  .bar { position: absolute; left: 0; bottom: 0; width: 680px; height: 14px; background: #1748e0; }
</style></head><body><div class="wrap">
  <div class="text">
    <div class="eyebrow"><b>Bahadır Karasu</b> · Kadıköy, Moda</div>
    <h1 lang="en">Nail Art<br>Studios</h1>
    <p>Kalıcı oje, jel, protez ve el boyaması nail art.<br>Herkes için. Online randevu.</p>
  </div>
  <img src="${base}/demo/galeri-siyah-beyaz-girdap-1600.webp" alt="">
  <div class="bar"></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// Same origin as the site first: web fonts are CORS-restricted, about:blank could not load them.
await page.goto(`${base}/robots.txt`);
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og-varsayilan.jpg", type: "jpeg", quality: 85 });
await browser.close();
console.log("✓ public/og-varsayilan.jpg");
