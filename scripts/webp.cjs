const sharp = require(process.argv[2]);
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "assets", "shots");
(async () => {
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".png"))) {
    const mobile = f.includes("mobile");
    await sharp(path.join(dir, f)).resize({ width: mobile ? 560 : 1440 }).webp({ quality: 80 }).toFile(path.join(dir, f.replace(".png", ".webp")));
    fs.unlinkSync(path.join(dir, f));
  }
  console.log(fs.readdirSync(dir).map(f => f + " " + fs.statSync(path.join(dir, f)).size).join("\n"));
})();
