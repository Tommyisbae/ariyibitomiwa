// Runs automatically before every build (npm "prebuild").
// Stops the build with a clear message instead of shipping something broken.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const problems = [];

// 1. Every project and case-study image the site uses needs its small
//    versions. Fix: npm run images
const WIDTHS = [640, 960, 1240];
const sources = readdirSync("src")
  .filter((f) => /\.(tsx?|jsx?)$/.test(f))
  .map((f) => readFileSync(path.join("src", f), "utf8"))
  .join("\n");
const used = new Set(
  [...sources.matchAll(/["'`]\/(projects|case-studies)\/([^"'`/]+)\.(jpe?g|png|webp|avif)["'`]/gi)].map(
    (m) => `${m[1]}/${m[2]}`,
  ),
);
for (const ref of used) {
  const [dir, name] = ref.split("/");
  for (const w of WIDTHS) {
    for (const ext of ["avif", "webp"]) {
      const out = path.join("public", "img", dir, `${name}-${w}.${ext}`);
      if (!existsSync(out)) problems.push(`Missing ${out}. Run: npm run images`);
    }
  }
}

// 2. The inline script in index.html must match the hash allowed by the
//    Content-Security-Policy in vercel.json, or the browser will block it.
const html = readFileSync("index.html", "utf8");
const vercel = readFileSync("vercel.json", "utf8");
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
for (const code of inline) {
  const hash = `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
  if (!vercel.includes(hash)) {
    problems.push(
      `The inline <script> in index.html changed. In vercel.json, replace the old 'sha256-…' value in script-src with: ${hash}`,
    );
  }
}

// 3. index.html preloads the first project's cover so it paints sooner.
//    It must be the same image as the first project in src/content.tsx.
const app = readFileSync("src/content.tsx", "utf8");
const first = app.match(/const PROJECTS = \[[\s\S]*?coverUrl: "\/projects\/([^."]+)\./);
const preload = html.match(/imagesrcset="\/img\/projects\/([^-"]+(?:-[a-z]+)*)-640\.avif/);
if (first && preload && first[1] !== preload[1]) {
  problems.push(
    `index.html preloads "${preload[1]}" but the first project is "${first[1]}". Update the preload <link> in index.html.`,
  );
}

if (problems.length) {
  console.error("\nBuild stopped:\n" + problems.map((p) => "  - " + p).join("\n") + "\n");
  process.exit(1);
}
console.log("Pre-build checks passed.");
