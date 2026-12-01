// Generates small AVIF and WebP versions of the site's images.
// Run after adding or replacing an image: npm run images
import sharp from "sharp";
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const OUT = "public/img";
const WIDTHS = [640, 960, 1240];

const jobs = [
  { dir: "public/projects", widths: WIDTHS },
  { dir: "public/case-studies", widths: WIDTHS },
];

for (const { dir, widths } of jobs) {
  const sub = path.basename(dir);
  await mkdir(path.join(OUT, sub), { recursive: true });
  for (const file of await readdir(dir)) {
    if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) continue;
    const name = file.replace(/\.[^.]+$/, "");
    const srcTime = (await stat(path.join(dir, file))).mtimeMs;
    let made = 0;
    for (const w of widths) {
      const base = sharp(path.join(dir, file)).resize({ width: w, withoutEnlargement: true });
      for (const [ext, encode] of [
        ["avif", (s) => s.avif({ quality: 55, effort: 6 })],
        ["webp", (s) => s.webp({ quality: 78 })],
      ]) {
        const out = path.join(OUT, sub, `${name}-${w}.${ext}`);
        const fresh = await stat(out).then((s) => s.mtimeMs >= srcTime).catch(() => false);
        if (fresh) continue;
        await encode(base.clone()).toFile(out);
        made++;
      }
    }
    if (made) console.log(`${sub}/${name}: ${made} file(s)`);
  }
}

// Profile photo: small for the header, larger for the lightbox, plus favicons.
const avatar = "public/avatar.png";
await sharp(avatar).resize(176, 176).webp({ quality: 82 }).toFile(`${OUT}/avatar-176.webp`);
await sharp(avatar).resize(344, 344).webp({ quality: 82 }).toFile(`${OUT}/avatar-344.webp`);
await sharp(avatar).resize(48, 48).png({ compressionLevel: 9 }).toFile("public/favicon.png");
await sharp(avatar).resize(180, 180).png({ compressionLevel: 9 }).toFile("public/apple-touch-icon.png");
console.log("avatar + favicons");
