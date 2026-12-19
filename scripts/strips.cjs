// Builds the "more screens" strips under each project and writes them into index.html.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const cap = (en, ar) => `<span class="g-cap"><span data-en>${en}</span><span data-ar>${ar}</span></span>`;
// item: [file, w, h, en, ar, lang?]  lang = "en" | "ar" | undefined (both)
const a = ([file, w, h, en, ar, lang]) =>
  `<a${lang ? ` data-${lang}` : ""} href="assets/gallery/${file}.webp" target="_blank" rel="noopener"><img src="assets/gallery/${file}.webp" width="${w}" height="${h}" alt="${lang === "ar" ? ar : en}" loading="lazy" decoding="async">${cap(en, ar)}</a>`;
const both = (base, w, h, en, ar) => [[`${base}-en`, w, h, en, ar, "en"], [`${base}-ar`, w, h, en, ar, "ar"]];
const strip = (titleEn, titleAr, items, cls = "") =>
  `<div class="strip-wrap">
            <p class="strip-title"><span data-en>${titleEn}</span><span data-ar>${titleAr}</span></p>
            <div class="strip${cls}">
              ${items.map(a).join("\n              ")}
            </div>
          </div>`;
const F = (f, en, ar) => [f, 1340, 636, en, ar];
const fisst = strip("Inside the app · a demo company with sample data", "من جوّا المنصة · شركة تجريبية ببيانات تجريبية", [
  F("fisst-dashboard-light", "Dashboard", "لوحة التحكم"),
  F("fisst-dashboard-dark", "Dashboard in dark mode", "لوحة التحكم بالوضع الداكن"),
  F("fisst-profit-dark", "Profitability: cost, profit and margin", "الربحية: التكلفة والربح والهامش"),
  F("fisst-board-light", "Workflow board", "لوحة سير العمل"),
  F("fisst-board-dark", "Workflow board in dark mode", "لوحة سير العمل بالوضع الداكن"),
  F("fisst-quotation", "Quotation preview on the letterhead", "معاينة عرض السعر على ورق الشركة"),
]);
const S = (b, en, ar) => both(`sunbol-${b}`, 1340, 838, en, ar);
const sunbol = strip("The packs", "الطرود", [
  ...S("packages", "Choose a pack type", "اختار نوع الطرد"),
  ...S("food", "Food baskets by size", "السلال الغذائية حسب الحجم"),
  ...S("build", "Build your own pack", "صمّم طردك بنفسك"),
  ...S("bulk", "Orders for organizations", "طلبات المنظمات والشركات"),
]);
const V = (b, en, ar) => both(`vaelora-${b}`, 390, 844, en, ar);
const skies = strip("The sky through the day", "السما على مدار اليوم", [
  ...V("sky-dawn", "Dawn", "الفجر"),
  ...V("sky-sunrise", "Sunrise", "الشروق"),
  ...V("sky-gold", "Golden hour", "الساعة الذهبية"),
  ...V("sky-dusk", "Dusk", "المغيب"),
  ...V("sky-night", "Night", "الليل"),
], " strip-phones");
const stats = strip("Recording and stats · sample walk", "التسجيل والإحصائيات · مشية تجريبية", [
  ...V("live", "Live recording", "تسجيل مباشر"),
  ...V("recap", "Walk recap", "ملخص المشية"),
  ...V("profile", "Profile and weekly stats", "الملف والإحصائيات الأسبوعية"),
  ...V("place", "A place, hour by hour", "مكان، ساعة بساعة"),
], " strip-phones");
const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
html = html.replace(/\n          <div class="strip-wrap">[\s\S]*?\n          <\/div>(?=\n)/g, ""); // idempotent
const insert = (id, block) => {
  const start = html.indexOf(`id="${id}"`);
  const end = html.indexOf("\n        </article>", start);
  if (start < 0 || end < 0) throw new Error(id);
  html = html.slice(0, end) + "\n          " + block + html.slice(end);
};
insert("fisst", fisst);
insert("sunbol", sunbol);
insert("vaelora", skies + "\n          " + stats);
fs.writeFileSync(file, html);
console.log("ok", (html.match(/strip-wrap/g) || []).length);
