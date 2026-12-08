// Reproducible brand asset generator for mk-portfolio.
// `sharp` is a devDependency; run from the repo root:
//   node tools/generate-brand-assets.mjs
// Outputs (SVG-rendered, no network fonts; Georgia + Arial/Helvetica):
//   public/og/default.png                    1200x630
//   public/og/song.png                       1200x630
//   src/assets/projects/song/cover.webp      1600x1000
//   src/assets/projects/codebase-assistant/cover.webp 1600x1000
//   public/favicon.svg
// Visual direction: docs/design/DIRECTION.md ("Operations manual").
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Exact tokens from docs/design/DIRECTION.md.
const T = {
  paper: "#EDEFF2",
  surface: "#F7F8FA",
  ink: "#0D1117",
  muted: "#59626C",
  line: "#C4CAD1",
  accent: "#1D33C4",
  accentSoft: "#DEE3FF",
};

const SANS = "Arial, Helvetica, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function rule(x, y, w, color = T.ink, height = 2) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${height}" fill="${color}"/>`;
}

/* ---------------- public/og/default.png ---------------- */
function defaultSvg() {
  const W = 1200;
  const H = 630;
  return svg(
    W,
    H,
    [
      `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
      rule(64, 64, 1072),
      `<text x="64" y="150" font-family="${SANS}" font-size="28" font-weight="600" fill="${T.ink}">Mukesh Kumar</text>`,
      `<text x="64" y="250" font-family="${SERIF}" font-size="68" fill="${T.ink}">I build full-stack products</text>`,
      `<text x="64" y="330" font-family="${SERIF}" font-size="68" fill="${T.ink}">and own what happens after deploy.</text>`,
      `<text x="64" y="430" font-family="${SANS}" font-size="26" fill="${T.muted}">Full-stack developer in Hyderabad, India</text>`,
      `<text x="64" y="560" font-family="${SANS}" font-size="26" fill="${T.muted}">React, Node.js, PostgreSQL, Cloudflare</text>`,
      `<rect x="1108" y="150" width="12" height="120" fill="${T.accent}"/>`,
      rule(64, H - 64, 1072, T.line, 1),
    ].join(""),
  );
}

/* ---------------- public/og/song.png ---------------- */
function songSvg() {
  const W = 1200;
  const H = 630;
  return svg(
    W,
    H,
    [
      `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
      rule(64, 64, 1072),
      `<text x="64" y="150" font-family="${SANS}" font-size="26" font-weight="600" fill="${T.ink}">Song - case study</text>`,
      `<text x="64" y="250" font-family="${SERIF}" font-size="64" fill="${T.ink}">A music PWA that</text>`,
      `<text x="64" y="326" font-family="${SERIF}" font-size="64" fill="${T.ink}">survives the phone</text>`,
      `<text x="64" y="430" font-family="${SANS}" font-size="28" fill="${T.muted}">Streams at 320 kbps. Five RLS tables. Three rate-limit tiers.</text>`,
      `<text x="64" y="560" font-family="${SANS}" font-size="24" fill="${T.muted}">mk-portfolio-4ua.pages.dev</text>`,
      `<rect x="1108" y="150" width="12" height="120" fill="${T.accent}"/>`,
      rule(64, H - 64, 1072, T.line, 1),
    ].join(""),
  );
}

/* ------------- src/assets/projects/song/cover.webp ------------- */
function songCoverSvg() {
  const W = 1600;
  const H = 1000;
  return svg(
    W,
    H,
    [
      `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
      rule(80, 80, W - 160),
      `<text x="80" y="560" font-family="${SERIF}" font-size="200" fill="${T.ink}">Song</text>`,
      `<text x="80" y="660" font-family="${SANS}" font-size="40" fill="${T.muted}">A private music player that</text>`,
      `<text x="80" y="712" font-family="${SANS}" font-size="40" fill="${T.muted}">keeps playing when the phone locks.</text>`,
      `<g fill="none" stroke="${T.accent}" stroke-width="3" stroke-linecap="round">`,
      `<path d="M1180 520 a320 320 0 0 1 0 -320"/>`,
      `<path d="M1230 540 a380 380 0 0 1 0 -360"/>`,
      `<path d="M1280 560 a440 440 0 0 1 0 -400"/>`,
      `</g>`,
      rule(80, H - 80, W - 160, T.line, 1),
    ].join(""),
  );
}

/* ------- src/assets/projects/codebase-assistant/cover.webp ------- */
function codebaseCoverSvg() {
  const W = 1600;
  const H = 1000;
  return svg(
    W,
    H,
    [
      `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
      rule(80, 80, W - 160),
      `<text x="80" y="500" font-family="${SERIF}" font-size="116" fill="${T.ink}">Codebase</text>`,
      `<text x="80" y="624" font-family="${SERIF}" font-size="116" fill="${T.ink}">Assistant</text>`,
      `<text x="80" y="724" font-family="${SANS}" font-size="40" fill="${T.muted}">Answers questions about your code</text>`,
      `<text x="80" y="776" font-family="${SANS}" font-size="40" fill="${T.muted}">without leaving your machine.</text>`,
      `<g fill="none" stroke="${T.accent}" stroke-width="3">`,
      `<path d="M1180 760 h320 M1180 700 h320 M1180 640 h320"/>`,
      `<rect x="1180" y="560" width="320" height="240" rx="8"/>`,
      `</g>`,
      rule(80, H - 80, W - 160, T.line, 1),
    ].join(""),
  );
}

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${T.ink}"/>
  <path d="M17 44V20h5.5l9.5 13.5L41.5 20H47v24h-5V29l-10 14-10-14v15z" fill="${T.paper}"/>
</svg>
`;

async function emitPng(outPath, svgString, paletteMeta = {}) {
  await mkdir(path.dirname(outPath), { recursive: true });
  const png = await sharp(Buffer.from(svgString))
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  await writeFile(outPath, png);
  const meta = await sharp(png).metadata();
  return { outPath, bytes: png.length, width: meta.width, height: meta.height, format: meta.format, ...paletteMeta };
}

async function emitWebp(outPath, svgString, quality = 88) {
  await mkdir(path.dirname(outPath), { recursive: true });
  const webp = await sharp(Buffer.from(svgString)).webp({ quality }).toBuffer();
  await writeFile(outPath, webp);
  const meta = await sharp(webp).metadata();
  return { outPath, bytes: webp.length, width: meta.width, height: meta.height, format: meta.format };
}

async function main() {
  const results = [];

  results.push(await emitPng(path.join(ROOT, "public/og/default.png"), defaultSvg()));
  results.push(await emitPng(path.join(ROOT, "public/og/song.png"), songSvg()));
  results.push(await emitWebp(path.join(ROOT, "src/assets/projects/song/cover.webp"), songCoverSvg()));
  results.push(await emitWebp(path.join(ROOT, "src/assets/projects/codebase-assistant/cover.webp"), codebaseCoverSvg()));

  await mkdir(path.join(ROOT, "public"), { recursive: true });
  await writeFile(path.join(ROOT, "public/favicon.svg"), FAVICON, "utf8");
  results.push({ outPath: path.join(ROOT, "public/favicon.svg"), bytes: Buffer.byteLength(FAVICON) });

  for (const r of results) {
    const rel = path.relative(ROOT, r.outPath);
    console.log(`${rel}\t${r.format ?? "svg"}\t${r.width ?? "-"}x${r.height ?? "-"}\t${r.bytes} B`);
  }

  // Budget checks.
  const budgets = [
    { suffix: "public/og/default.png", max: 200 * 1024, expect: [1200, 630] },
    { suffix: "public/og/song.png", max: 200 * 1024, expect: [1200, 630] },
    { suffix: "src/assets/projects/song/cover.webp", max: 250 * 1024, expect: [1600, 1000] },
    { suffix: "src/assets/projects/codebase-assistant/cover.webp", max: 250 * 1024, expect: [1600, 1000] },
  ];
  let ok = true;
  for (const b of budgets) {
    const r = results.find((x) => x.outPath.replace(/\\/g, "/").endsWith(b.suffix));
    if (!r) { ok = false; console.error(`missing ${b.suffix}`); continue; }
    if (r.bytes > b.max) { ok = false; console.error(`${b.suffix} over budget: ${r.bytes} > ${b.max}`); }
    if (r.width !== b.expect[0] || r.height !== b.expect[1]) { ok = false; console.error(`${b.suffix} wrong size ${r.width}x${r.height}`); }
  }
  if (!ok) process.exitCode = 1;
}

main().catch((err) => { console.error(err); process.exit(1); });
