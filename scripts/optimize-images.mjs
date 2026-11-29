// Generates small AVIF and WebP versions of the site's images.
// Run after adding or replacing an image: npm run images
import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const OUT = "public/img";
const WIDTHS = [640, 1240];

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
    for (const w of widths) {
      const base = sharp(path.join(dir, file)).resize({ width: w, withoutEnlargement: true });
      await base.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(OUT, sub, `${name}-${w}.avif`));
      await base.clone().webp({ quality: 78 }).toFile(path.join(OUT, sub, `${name}-${w}.webp`));
    }
    console.log(`${sub}/${name}`);
  }
}

// Profile photo: small for the header, larger for the lightbox, plus favicons.
const avatar = "public/avatar.png";
await sharp(avatar).resize(176, 176).webp({ quality: 82 }).toFile(`${OUT}/avatar-176.webp`);
await sharp(avatar).resize(344, 344).webp({ quality: 82 }).toFile(`${OUT}/avatar-344.webp`);
await sharp(avatar).resize(48, 48).png({ compressionLevel: 9 }).toFile("public/favicon.png");
await sharp(avatar).resize(180, 180).png({ compressionLevel: 9 }).toFile("public/apple-touch-icon.png");
console.log("avatar + favicons");
