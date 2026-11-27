// Shared SVG building blocks in the ahkOS style: embedded fonts, cut-corner frames, chips and text wrapping.
import { readFileSync } from "node:fs";

const FONT_DIR = new URL("../assets/fonts/", import.meta.url);
const METRICS = JSON.parse(readFileSync(new URL("metrics.json", FONT_DIR), "utf8"));

// The font files and the CSS family/weight each one provides
const FONTS = {
  "tektur-900": { family: "Tektur", weight: 900 },
  "tektur-700": { family: "Tektur", weight: 700 },
  "chakra-400": { family: "Chakra", weight: 400 },
  "chakra-600": { family: "Chakra", weight: 600 },
  "mono-400": { family: "Mono", weight: 400 },
};

// Default ahkOS Classic colours; replaced by the database's default theme on each build
export const palette = { k: "#060609", w: "#f1f1f5", blu: "#15f4ee", grn: "#00ff7f", red: "#ff1f4b", vio: "#a640ff", yel: "#ffe500" };

export function setPalette(colors) {
  if (colors) Object.assign(palette, colors);
}

export const color = (name) => palette[name] || name;

export function escapeXml(text) {
  return String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Width in pixels of `text` drawn with one of the embedded fonts.
export function textWidth(text, font, size, letterSpacing = 0) {
  const widths = METRICS[font];
  let total = 0;
  for (const char of String(text)) total += (widths[char] ?? 0.6) * size + letterSpacing;
  return total;
}

// Splits text into lines that fit `maxWidth`; the last line ends with "..." when `maxLines` cuts it short.
export function wrapText(text, font, size, maxWidth, maxLines = 99) {
  const lines = [];
  let current = "";
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = current ? current + " " + word : word;
    if (textWidth(next, font, size) <= maxWidth || !current) current = next;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, "") + "...";
  return kept;
}

function fontFaces(fontKeys) {
  return fontKeys
    .map((key) => {
      const data = readFileSync(new URL(key + ".woff2", FONT_DIR)).toString("base64");
      const { family, weight } = FONTS[key];
      return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
    })
    .join("");
}

// A complete SVG file. Animations stop for people who ask for reduced motion.
export function svgDocument({ width, height, fonts, css = "", body, title }) {
  const style = `${fontFaces(fonts)}
.tk{font-family:Tektur,sans-serif}.ch{font-family:Chakra,sans-serif}.mo{font-family:Mono,monospace}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
<title>${escapeXml(title)}</title>
<style>${style}</style>
${body}
</svg>
`;
}

// Points of a rectangle with its top-left and bottom-right corners cut off (the ahkOS window shape).
export function cutCorners(x, y, w, h, cut = 14) {
  return `${x + cut},${y} ${x + w},${y} ${x + w},${y + h - cut} ${x + w - cut},${y + h} ${x},${y + h} ${x},${y + cut}`;
}

// A neon frame: dark glass fill, coloured outline and corner ticks.
export function frame(x, y, w, h, accent, cut = 14) {
  const c = color(accent);
  return `<polygon points="${cutCorners(x, y, w, h, cut)}" fill="${c}" fill-opacity=".05" stroke="${c}" stroke-opacity=".55" stroke-width="1.2"/>
<path d="M${x + w - 26} ${y + 4}h22v10 M${x + 4} ${y + h - 14}v10h22" fill="none" stroke="${c}" stroke-width="2"/>
<line x1="${x + cut + 8}" y1="${y}" x2="${x + cut + 70}" y2="${y}" stroke="${c}" stroke-width="3"/>`;
}

// A small tag like the ones in the ahkOS Projects app. Returns the markup and its width.
export function chip(x, y, text, accent, size = 12) {
  const c = color(accent);
  const label = String(text).toUpperCase();
  const width = Math.round(textWidth(label, "mono-400", size, 0.8) + 18);
  const height = size + 12;
  const svg = `<g><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${c}" fill-opacity=".09" stroke="${c}" stroke-opacity=".5"/>
<text x="${x + 9}" y="${y + size + 3}" class="mo" font-size="${size}" letter-spacing=".8" fill="${c}">${escapeXml(label)}</text></g>`;
  return { svg, width, height };
}

// Chips laid out left to right, wrapping onto new rows. Returns the markup and the total height.
export function chipRows(x, y, maxWidth, texts, accent, size = 12, gap = 7) {
  let cursorX = x;
  let cursorY = y;
  let rowHeight = 0;
  const parts = [];
  for (const text of texts) {
    const probe = chip(0, 0, text, accent, size);
    if (cursorX + probe.width > x + maxWidth && cursorX > x) {
      cursorX = x;
      cursorY += rowHeight + gap;
    }
    const placed = chip(cursorX, cursorY, text, accent, size);
    parts.push(placed.svg);
    cursorX += placed.width + gap;
    rowHeight = placed.height;
  }
  return { svg: parts.join("\n"), height: texts.length ? cursorY - y + rowHeight : 0 };
}

// Faint grid and moving scanline used behind most panels.
export function backdrop(width, height, accent = "grn") {
  const c = color(accent);
  return `<defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="${c}" stroke-opacity=".06"/></pattern>
<linearGradient id="scan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}" stop-opacity=".10"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
<rect width="${width}" height="${height}" fill="${color("k")}"/>
<rect width="${width}" height="${height}" fill="url(#grid)"/>
<rect class="scan" x="0" y="-60" width="${width}" height="60" fill="url(#scan)"/>`;
}

export const scanCss = (height) => `.scan{animation:scan 6s linear infinite}@keyframes scan{to{transform:translateY(${height + 60}px)}}`;
