// Tech stack panel (curated tools with icons) and the experience timeline.
import { readFileSync } from "node:fs";
import { backdrop, color, cutCorners, escapeXml, fitFontSize, frame, scanCss, svgDocument, textWidth, wrapText } from "../svg.mjs";

const WIDTH = 900;
const TILE_WIDTH = 84;
const TILE_HEIGHT = 86;
const TILE_GAP = 8;
const TILES_LEFT = 226;
const ROW_GAP = 36;
const ICON_DIR = new URL("../../assets/icons/", import.meta.url);

const iconData = (file) => "data:image/png;base64," + readFileSync(new URL(file + ".png", ICON_DIR)).toString("base64");

// One tool: icon in a small cut-corner tile with its name underneath.
function tile([name, icon], x, y, accent, order) {
  const c = color(accent);
  const nameSize = fitFontSize(name, "body-600", 11.5, TILE_WIDTH - 10);
  return `<g class="tile" style="animation-delay:${order * 45}ms">
<polygon points="${cutCorners(x, y, TILE_WIDTH, TILE_HEIGHT, 8)}" fill="${c}" fill-opacity=".06" stroke="${c}" stroke-opacity=".35"/>
<image href="${iconData(icon)}" x="${x + TILE_WIDTH / 2 - 20}" y="${y + 11}" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>
<text x="${x + TILE_WIDTH / 2}" y="${y + 72}" text-anchor="middle" class="body" font-weight="600" font-size="${nameSize}" fill="${color("w")}" fill-opacity=".85">${escapeXml(name)}</text>
</g>`;
}

function categoryRow(category, y, firstOrder) {
  const c = color(category.color);
  const perRow = Math.floor((WIDTH - TILES_LEFT - 26 + TILE_GAP) / (TILE_WIDTH + TILE_GAP));
  const tiles = category.items.map((item, i) => {
    const x = TILES_LEFT + (i % perRow) * (TILE_WIDTH + TILE_GAP);
    const rowY = y + Math.floor(i / perRow) * (TILE_HEIGHT + TILE_GAP);
    return tile(item, x, rowY, category.color, firstOrder + i);
  });
  const rows = Math.ceil(category.items.length / perRow);
  const titleSize = fitFontSize(category.title, "display", 16, TILES_LEFT - 26 - 18);
  const label = `<text x="26" y="${y + 38}" class="disp" font-weight="700" font-size="${titleSize}" fill="${c}">${escapeXml(category.title)}</text>
<rect x="26" y="${y + 48}" width="120" height="3" fill="${c}" fill-opacity=".6"/>
<text x="26" y="${y + 68}" class="mono" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".5">${String(category.items.length).padStart(2, "0")} TOOLS</text>`;
  return { svg: label + tiles.join("\n"), height: rows * TILE_HEIGHT + (rows - 1) * TILE_GAP };
}

export function stackSvg(config) {
  let y = 26;
  let order = 0;
  const rows = [];
  config.techStack.forEach((category, i) => {
    const row = categoryRow(category, y, order);
    if (i > 0) rows.push(`<line x1="26" y1="${y - ROW_GAP / 2}" x2="${WIDTH - 26}" y2="${y - ROW_GAP / 2}" stroke="${color("w")}" stroke-opacity=".07"/>`);
    rows.push(row.svg);
    order += category.items.length;
    y += row.height + ROW_GAP;
  });
  const height = y - ROW_GAP + 26;
  const css = `${scanCss(height)}.tile{animation:tin .5s ease-out both}@keyframes tin{from{opacity:0;transform:translateY(6px)}}`;
  const body = `${backdrop(WIDTH, height)}${frame(0, 0, WIDTH, height, "grn")}${rows.join("\n")}`;
  const title = "Tech stack: " + config.techStack.map((c) => `${c.title.toLowerCase()}: ${c.items.map((item) => item[0]).join(", ")}`).join("; ");
  return svgDocument({ width: WIDTH, height, fonts: ["display", "body-600", "mono"], css, body, title });
}

// ahkOS descriptions use markdown and [g]...[/g] colour tags; GitHub images need plain text.
function plainText(text) {
  return String(text || "")
    .replace(/\[\/?[gybrvw]\]/g, "")
    .replace(/\*+/g, "")
    .replace(/^\s*[-•]\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function experienceLines(entry) {
  return wrapText(plainText(entry.description), "body-400", 14.5, WIDTH - 140, 3);
}

function entryHeight(entry) {
  return 74 + experienceLines(entry).length * 20;
}

function experienceEntry(entry, y, isLast) {
  const c = color(entry.color || "grn");
  const height = entryHeight(entry);
  const period = String(entry.period).toUpperCase();
  const periodWidth = textWidth(period, "mono", 12, 1.5);
  const orgSize = fitFontSize(entry.org, "display", 19, WIDTH - 26 - periodWidth - 24 - 74);
  const roleSize = fitFontSize(entry.role, "body-600", 15, WIDTH - 100);
  const lines = experienceLines(entry)
    .map((line, i) => `<text x="74" y="${y + 70 + i * 20}" class="body" font-size="14.5" fill="${color("w")}" fill-opacity=".78">${escapeXml(line)}</text>`)
    .join("\n");
  const rail = isLast ? "" : `<line x1="40" y1="${y + 22}" x2="40" y2="${y + height}" stroke="${c}" stroke-opacity=".35" stroke-width="2"/>`;
  return `${rail}<polygon points="40,${y + 2} 50,${y + 12} 40,${y + 22} 30,${y + 12}" fill="${c}"/>
<text x="74" y="${y + 18}" class="disp" font-weight="700" font-size="${orgSize}" fill="${color("w")}">${escapeXml(entry.org)}</text>
<text x="${WIDTH - 26}" y="${y + 18}" text-anchor="end" class="mono" font-size="12" letter-spacing="1.5" fill="${color("w")}" fill-opacity=".6">${escapeXml(period)}</text>
<text x="74" y="${y + 42}" class="body" font-weight="600" font-size="${roleSize}" fill="${c}">${escapeXml(entry.role)}</text>
${lines}`;
}

export function experienceSvg({ experience }) {
  let y = 26;
  const entries = experience.map((entry, i) => {
    const svg = experienceEntry(entry, y, i === experience.length - 1);
    y += entryHeight(entry);
    return svg;
  });
  const height = y + 4;
  const body = `${backdrop(WIDTH, height, "blu")}${frame(0, 0, WIDTH, height, "blu")}${entries.join("\n")}`;
  return svgDocument({ width: WIDTH, height, fonts: ["display", "body-400", "body-600", "mono"], css: scanCss(height), body, title: "Experience: " + experience.map((e) => `${e.role} at ${e.org}`).join("; ") });
}
