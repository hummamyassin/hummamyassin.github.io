// Captures screenshots of the live projects for the portfolio.
// Usage: node scripts/capture.mjs <playwright-index.js path>
import { pathToFileURL, fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";

const pw = await import(pathToFileURL(process.argv[2]).href);
const { chromium } = pw.default ?? pw;
const out = new URL("../assets/shots/", import.meta.url);
mkdirSync(out, { recursive: true });

const targets = [
  { name: "fisst", url: "https://fisst.app/" },
  { name: "sunbol", url: "https://sunbulatalkhair.com/" },
  { name: "vaelora", url: "http://127.0.0.1:3001/", skip: true },
];
const sizes = [
  { tag: "desktop", width: 1440, height: 900, scale: 1 },
  { tag: "mobile", width: 390, height: 844, scale: 2, mobile: true },
];
const locales = ["en", "ar"];

const browser = await chromium.launch({ channel: "msedge" });
for (const t of targets) {
  for (const loc of locales) {
    for (const s of sizes) {
      const ctx = await browser.newContext({
        viewport: { width: s.width, height: s.height },
        deviceScaleFactor: s.scale,
        isMobile: !!s.mobile,
        hasTouch: !!s.mobile,
        locale: loc === "ar" ? "ar-JO" : "en-US",
        extraHTTPHeaders: { "Accept-Language": loc === "ar" ? "ar-JO,ar" : "en-US,en" },
      });
      const page = await ctx.newPage();
      try {
        await page.goto(t.url, { waitUntil: "networkidle", timeout: 90000 });
      } catch (e) {
        console.log("load warn", t.name, e.message.split("\n")[0]);
      }
      await page.waitForTimeout(1500);
      const html = await page.evaluate(() => document.documentElement.lang);
      // Switch language with the site's own toggle when it opened in the other one.
      if (!html.startsWith(loc)) {
        const label = loc === "ar" ? "العربية" : "English";
        const btn = page.getByRole("button", { name: label }).or(page.getByRole("link", { name: label })).first();
        if (await btn.count()) {
          await btn.click().catch(() => {});
          await page.waitForLoadState("networkidle").catch(() => {});
          await page.waitForTimeout(1500);
        }
      }
      if (t.skip) {
        const skip = page.getByRole("button", { name: /Skip for now|تخطّ|تخط|لاحق/ }).first();
        if (await skip.count()) await skip.click().catch(() => {});
        await page.waitForTimeout(1200);
      }
      await page.addStyleTag({ content: "nextjs-portal{display:none!important}" }).catch(() => {});
      const lang = await page.evaluate(() => document.documentElement.lang);
      const file = new URL(`${t.name}-${loc}-${s.tag}.png`, out);
      await page.screenshot({ path: fileURLToPath(file) });
      console.log("saved", t.name, loc, s.tag, "lang=" + lang);
      await ctx.close();
    }
  }
}
await browser.close();
