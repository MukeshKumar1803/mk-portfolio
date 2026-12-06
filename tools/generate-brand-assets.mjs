// Reproducible brand asset generator for mk-portfolio.
// Run from a workspace where `sharp` is installed, e.g.:
//   node C:\Users\mk107\AppData\Local\Temp\opencode\assetgen\generate-brand-assets.mjs
// A copy lives at tools/generate-brand-assets.mjs inside the repo.
import sharp from "sharp";
import path from "node:path";

const ROOT = "C:/Users/mk107/Documents/mk-portfolio";

const T = {
  paper: "#f7f4ee",
  raised: "#fffdf8",
  ink: "#141210",
  muted: "#655e55",
  line: "#ddd6ca",
  accent: "#d8432b",
  accentStrong: "#a72f1c",
};

const FONT = "Arial, Helvetica, sans-serif";

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/* ------------------------------------------------------------------ */
/* default.png — 1200x630                                             */
/* ------------------------------------------------------------------ */
function defaultSvg() {
  const W = 1200,
    H = 630;
  const x = 64;
  const body = [
    `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
    // thin ink rule near top
    `<rect x="${x}" y="64" width="1072" height="2" fill="${T.ink}"/>`,
    // eyebrow
    `<text x="${x}" y="118" font-family="${FONT}" font-size="26" font-weight="700" letter-spacing="6" fill="${T.accentStrong}">MUKESH KUMAR</text>`,
    // title
    `<text x="${x}" y="238" font-family="${FONT}" font-size="72" font-weight="700" fill="${T.ink}">Full-stack developer</text>`,
    // second line
    `<text x="${x}" y="302" font-family="${FONT}" font-size="34" font-weight="400" fill="${T.muted}">building products that hold up in the real world.</text>`,
    // decorative accent bar (only decoration)
    `<rect x="${x}" y="368" width="8" height="56" fill="${T.accent}"/>`,
    // footer meta
    `<rect x="${x}" y="524" width="1072" height="1" fill="${T.line}"/>`,
    `<text x="${x}" y="576" font-family="${FONT}" font-size="26" font-weight="400" fill="${T.muted}">React · Node.js · PostgreSQL · Cloudflare</text>`,
  ].join("");
  return svg(W, H, body);
}

/* ------------------------------------------------------------------ */
/* song.png — 1200x630                                                 */
/* ------------------------------------------------------------------ */
function songSvg() {
  const W = 1200,
    H = 630;
  const x = 64;
  const body = [
    `<rect width="${W}" height="${H}" fill="${T.paper}"/>`,
    `<rect x="${x}" y="64" width="1072" height="2" fill="${T.ink}"/>`,
    `<text x="${x}" y="118" font-family="${FONT}" font-size="26" font-weight="700" letter-spacing="6" fill="${T.accentStrong}">SONG · CASE STUDY</text>`,
    // title over two lines
    `<text x="${x}" y="216" font-family="${FONT}" font-size="64" font-weight="700" fill="${T.ink}">A music PWA that</text>`,
    `<text x="${x}" y="292" font-family="${FONT}" font-size="64" font-weight="700" fill="${T.ink}">survives the phone</text>`,
    // accent marker
    `<rect x="${x}" y="344" width="8" height="56" fill="${T.accent}"/>`,
    // metric row
    `<text x="${x}" y="456" font-family="${FONT}" font-size="28" font-weight="400" fill="${T.muted}">320 kbps    ·    5 RLS tables    ·    3 rate-limit tiers</text>`,
    // footer
    `<rect x="${x}" y="524" width="1072" height="1" fill="${T.line}"/>`,
    `<text x="${x}" y="576" font-family="${FONT}" font-size="24" font-weight="400" fill="${T.muted}">mukesh-portfolio.pages.dev</text>`,
  ].join("");
  return svg(W, H, body);
}

/* ------------------------------------------------------------------ */
/* cover.webp — 1600x1000                                             */
/* ------------------------------------------------------------------ */
function coverSvg() {
  const W = 1600,
    H = 1000;
  const x = 100;
  const body = [
    `<rect width="${W}" height="${H}" fill="${T.ink}"/>`,
    // subtle oversized translucent arcs (SVG strokes, no bitmap)
    `<g fill="none" stroke="${T.paper}" stroke-opacity="0.10" stroke-width="2">`,
    `<circle cx="1360" cy="300" r="240"/>`,
    `<circle cx="1360" cy="300" r="360"/>`,
    `<circle cx="1360" cy="300" r="480"/>`,
    `</g>`,
    `<path d="M100 900 Q 300 760 500 900 T 900 900 T 1300 900 T 1700 900" fill="none" stroke="${T.paper}" stroke-opacity="0.10" stroke-width="2"/>`,
    // large title
    `<text x="${x}" y="430" font-family="${FONT}" font-size="180" font-weight="700" fill="${T.paper}">Song</text>`,
    // thin accent rule (accent used once)
    `<rect x="${x}" y="492" width="240" height="4" fill="${T.accent}"/>`,
    // tagline, two lines
    `<text x="${x}" y="596" font-family="${FONT}" font-size="42" font-weight="400" fill="${T.paper}" fill-opacity="0.92">A private music player that keeps playing</text>`,
    `<text x="${x}" y="654" font-family="${FONT}" font-size="42" font-weight="400" fill="${T.paper}" fill-opacity="0.92">when the phone locks.</text>`,
    // footer meta
    `<text x="${x}" y="920" font-family="${FONT}" font-size="26" font-weight="400" letter-spacing="4" fill="${T.paper}" fill-opacity="0.55">CASE STUDY · MUKESH KUMAR</text>`,
  ].join("");
  return svg(W, H, body);
}

/* ------------------------------------------------------------------ */
async function main() {
  const jobs = [
    {
      out: path.join(ROOT, "public/og/default.png"),
      svg: defaultSvg(),
      width: 1200,
      height: 630,
      opts: { compressionLevel: 9, quality: 90 },
    },
    {
      out: path.join(ROOT, "public/og/song.png"),
      svg: songSvg(),
      width: 1200,
      height: 630,
      opts: { compressionLevel: 9, quality: 90 },
    },
    {
      out: path.join(ROOT, "src/assets/projects/song/cover.webp"),
      svg: coverSvg(),
      width: 1600,
      height: 1000,
      opts: { quality: 72, effort: 6 },
    },
  ];

  for (const job of jobs) {
    const buf = await sharp(Buffer.from(job.svg))
      .resize(job.width, job.height)
      .toBuffer(job.out.endsWith(".webp") ? "webp" : "png", job.opts);
    await sharp(buf).toFile(job.out);
    const meta = await sharp(job.out).metadata();
    console.log(
      `${job.out}  ${meta.width}x${meta.height}  ${buf.length} bytes  (${meta.format})`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
