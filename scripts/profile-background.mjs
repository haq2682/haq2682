// Square profile-picture background (LinkedIn, Upwork, Fiverr): the ahkOS circuit board around the edges,
// fading into a calm dark centre with a soft studio glow where the head and shoulders go.
// Writes linkedin/profile-bg.svg plus 1024px and 2048px PNGs and a circle-cropped preview.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { color, svgDocument } from "./svg.mjs";
import { circuitBoard } from "./banner-circuit.mjs";

const SIZE = 512; // drawn at 512 and rendered at 2x / 4x, so the traces keep their banner scale on a small avatar
const OUT_DIR = new URL("../linkedin/", import.meta.url);
const CENTRE = { x0: SIZE * 0.2, x1: SIZE * 0.8, y0: SIZE * 0.12, y1: SIZE * 0.95 };

// Darkens the middle so the board fades out behind the person, then adds the studio glow and an edge vignette.
function lighting() {
  const k = color("k");
  return `<defs>
<radialGradient id="calm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${k}" stop-opacity=".94"/><stop offset=".55" stop-color="${k}" stop-opacity=".8"/><stop offset="1" stop-color="${k}" stop-opacity="0"/></radialGradient>
<radialGradient id="studio" cx=".5" cy=".4" r=".42"><stop offset="0" stop-color="${color("blu")}" stop-opacity=".16"/><stop offset=".6" stop-color="${color("grn")}" stop-opacity=".05"/><stop offset="1" stop-color="${color("grn")}" stop-opacity="0"/></radialGradient>
<radialGradient id="vignette" cx=".5" cy=".5" r=".72"><stop offset=".7" stop-color="${k}" stop-opacity="0"/><stop offset="1" stop-color="${k}" stop-opacity=".55"/></radialGradient>
</defs>
<rect width="${SIZE}" height="${SIZE}" fill="url(#calm)"/>
<rect width="${SIZE}" height="${SIZE}" fill="url(#studio)"/>
<rect width="${SIZE}" height="${SIZE}" fill="url(#vignette)"/>`;
}

function backgroundSvg() {
  const board = circuitBoard({ width: SIZE, height: SIZE, seed: 11, pulseCount: 12, avoid: [CENTRE] });
  return svgDocument({ width: SIZE, height: SIZE, fonts: ["mono"], body: board + "\n" + lighting(), title: "Profile picture background" });
}

// Chrome screenshot of a page; `scale` sets the output resolution.
function screenshot(url, pngPath, scale) {
  execFileSync("google-chrome", ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--force-device-scale-factor=${scale}`, `--window-size=${SIZE},${SIZE}`, `--screenshot=${pngPath}`, url], { stdio: "ignore" });
}

mkdirSync(OUT_DIR, { recursive: true });
const svgUrl = new URL("profile-bg.svg", OUT_DIR);
writeFileSync(svgUrl, backgroundSvg());
screenshot(svgUrl.href, fileURLToPath(new URL("profile-bg.png", OUT_DIR)), 2);
screenshot(svgUrl.href, fileURLToPath(new URL("profile-bg@2x.png", OUT_DIR)), 4);

// Preview of how the platforms crop it: a circle on a light page.
const previewUrl = new URL("profile-bg-preview.html", OUT_DIR);
writeFileSync(previewUrl, `<!doctype html><body style="margin:0;background:#f3f2ef;display:grid;place-items:center;height:${SIZE}px"><img src="profile-bg.svg" style="width:${SIZE - 40}px;border-radius:50%;display:block"></body>`);
screenshot(previewUrl.href, fileURLToPath(new URL("profile-bg-preview.png", OUT_DIR)), 1);
console.log("Wrote linkedin/profile-bg.svg, profile-bg.png (1024), profile-bg@2x.png (2048) and profile-bg-preview.png");
