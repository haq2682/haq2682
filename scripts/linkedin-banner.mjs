// LinkedIn banner (1584x396) in the ahkOS neon-circuit style: writes linkedin/banner.svg, then renders PNGs with Chrome.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import config from "../profile.config.mjs";
import { color, escapeXml, fitFontSize, svgDocument, textWidth } from "./svg.mjs";
import { circuitBoard } from "./banner-circuit.mjs";

const WIDTH = 1584;
const HEIGHT = 396;
const HEADLINE = ["BUILDING SCALABLE AI, DATA,", "& FULL-STACK SYSTEMS"];
const HIGHLIGHTS = { AI: "vio", DATA: "blu", "FULL-STACK": "grn" };
const CONTENT_LEFT = 490; // LinkedIn's profile photo covers the bottom-left, so text starts here
const CONTENT_RIGHT = 1288;
// Text and insignia areas where the circuitry stays quiet (no pulses or part labels)
const CLEAR_AREAS = [
  { x0: CONTENT_LEFT - 40, x1: CONTENT_RIGHT + 30, y0: 44, y1: 330 },
  { x0: 1318, x1: 1576, y0: 98, y1: 300 },
];
const OUT_DIR = new URL("../linkedin/", import.meta.url);
const ICON_DIR = new URL("../assets/icons/", import.meta.url);
const INSIGNIA = "data:image/png;base64," + readFileSync(new URL("../assets/insignia.png", import.meta.url)).toString("base64");

const SKILL_GROUPS = [
  { title: "LANGUAGES", color: "yel", icons: ["typescript", "python"] },
  { title: "FULL-STACK", color: "grn", icons: ["react", "nextjs", "nodejs", "fastapi"] },
  { title: "AI & AGENTS", color: "vio", icons: ["openai", "langchain", "crewai", "mcp"] },
  { title: "DATA", color: "blu", icons: ["postgresql", "spark", "kafka", "airflow"] },
];

const iconData = (file) => "data:image/png;base64," + readFileSync(new URL(file + ".png", ICON_DIR)).toString("base64");

// One headline line, with the highlighted words in their own neon colours.
function headlineSpans(line) {
  return line
    .split(" ")
    .map((word) => {
      const key = word.replace(/[,]/g, "");
      const fill = HIGHLIGHTS[key] ? color(HIGHLIGHTS[key]) : color("w");
      return `<tspan fill="${fill}">${escapeXml(word)}</tspan>`;
    })
    .join(" ");
}

// Two-line headline in the display font.
function headline() {
  const maxWidth = CONTENT_RIGHT - CONTENT_LEFT;
  const size = Math.min(...HEADLINE.map((line) => fitFontSize(line, "display", 52, maxWidth)));
  return HEADLINE.map((line, i) => `<text x="${CONTENT_LEFT}" y="${114 + i * Math.round(size * 1.18)}" class="disp" font-size="${size}">${headlineSpans(line)}</text>`).join("\n");
}

function textBlock() {
  const role = config.headerRole;
  const size = fitFontSize(role, "mono", 18, CONTENT_RIGHT - CONTENT_LEFT - 20, 1.5);
  return `<text x="${CONTENT_LEFT + 2}" y="68" class="mono" font-size="14" letter-spacing="3" fill="${color("red")}">// OPERATOR PROFILE</text>
${headline()}
<text x="${CONTENT_LEFT + 2}" y="204" class="mono" font-size="${size}" letter-spacing="1.5" fill="${color("w")}" fill-opacity=".82">${escapeXml(role)}</text>
<line x1="${CONTENT_LEFT}" y1="222" x2="${CONTENT_RIGHT}" y2="222" stroke="${color("grn")}" stroke-opacity=".3"/>
<rect x="${CONTENT_LEFT}" y="221" width="90" height="3" fill="${color("grn")}"/>`;
}

// One skill group: a coloured label over a row of icon tiles.
function skillGroup(group, x, y) {
  const c = color(group.color);
  const tiles = group.icons.map((icon, i) => {
    const tx = x + i * 52;
    return `<polygon points="${tx + 7},${y} ${tx + 46},${y} ${tx + 46},${y + 39} ${tx + 39},${y + 46} ${tx},${y + 46} ${tx},${y + 7}" fill="${color("k")}" stroke="${c}" stroke-opacity=".7"/>
<polygon points="${tx + 7},${y} ${tx + 46},${y} ${tx + 46},${y + 39} ${tx + 39},${y + 46} ${tx},${y + 46} ${tx},${y + 7}" fill="${c}" fill-opacity=".08"/>
<image href="${iconData(icon)}" x="${tx + 9}" y="${y + 9}" width="28" height="28" preserveAspectRatio="xMidYMid meet"/>`;
  });
  const label = `<text x="${x}" y="${y - 12}" class="mono" font-size="12" letter-spacing="2" fill="${c}">${escapeXml(group.title)}</text>
<rect x="${x}" y="${y - 7}" width="24" height="2" fill="${c}"/>`;
  return { svg: label + tiles.join("\n"), width: group.icons.length * 52 - 6 };
}

function skillRow() {
  let x = CONTENT_LEFT;
  return SKILL_GROUPS.map((group) => {
    const placed = skillGroup(group, x, 266);
    x += placed.width + 30;
    return placed.svg;
  }).join("\n");
}

// Insignia with the site link under it, centred between the top and bottom bars.
function sidePanel() {
  const left = 1330;
  const url = "AHKOS.VERCEL.APP";
  const urlWidth = textWidth(url, "mono", 13, 2);
  const urlX = left + 118 - urlWidth / 2;
  const groupHeight = 136 + 16 + 24;
  const top = Math.round((28 + HEIGHT - 30) / 2 - groupHeight / 2);
  const boxY = top + 136 + 16;
  return `<defs><mask id="ins"><image href="${INSIGNIA}" x="${left}" y="${top}" width="236" height="136"/></mask>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g filter="url(#glow)"><rect x="${left}" y="${top}" width="236" height="136" fill="${color("grn")}" mask="url(#ins)"/></g>
<rect x="${urlX - 12}" y="${boxY}" width="${urlWidth + 22}" height="24" fill="${color("k")}" stroke="${color("grn")}" stroke-opacity=".5"/>
<text x="${urlX}" y="${boxY + 17}" class="mono" font-size="13" letter-spacing="2" fill="${color("grn")}">${url}</text>`;
}

function chromeBars() {
  const grn = color("grn");
  const bars = Array.from({ length: 26 }, (_, i) => `<rect x="${CONTENT_LEFT + i * 4}" y="${HEIGHT - 20}" width="${i % 3 ? 1.5 : 2.5}" height="8" fill="${color("w")}" fill-opacity=".35"/>`).join("");
  return `<rect width="${WIDTH}" height="28" fill="${color("k")}"/><polygon points="0,0 132,0 114,28 0,28" fill="${grn}"/>
<text x="16" y="20" class="disp" font-size="16" fill="${color("k")}">ahkOS</text>
<text x="138" y="19" class="mono" font-size="13" letter-spacing="2" fill="${grn}">//// LINKEDIN.PROFILE</text>
<text x="${WIDTH - 18}" y="19" text-anchor="end" class="mono" font-size="13" letter-spacing="2" fill="${color("w")}" fill-opacity=".6">AHK · SESSION ACTIVE</text>
<line x1="0" y1="28" x2="${WIDTH}" y2="28" stroke="${grn}" stroke-opacity=".4"/>
<rect y="${HEIGHT - 30}" width="${WIDTH}" height="30" fill="${color("k")}" fill-opacity=".85"/>
<line x1="0" y1="${HEIGHT - 30}" x2="${WIDTH}" y2="${HEIGHT - 30}" stroke="${grn}" stroke-opacity=".3"/>${bars}
<text x="${CONTENT_LEFT + 120}" y="${HEIGHT - 12}" class="mono" font-size="12" letter-spacing="2" fill="${color("w")}" fill-opacity=".55">LAHORE, PK  ◆  UTC+5  ◆  REMOTE READY</text>
<text x="${WIDTH - 18}" y="${HEIGHT - 12}" text-anchor="end" class="mono" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".45">WIN_01 // ${WIDTH}x${HEIGHT}</text>`;
}

// Dark band behind the text so it stays readable over the circuitry.
function scrim() {
  const k = color("k");
  return `<defs><linearGradient id="scrim" x1="0" x2="1"><stop offset="0" stop-color="${k}" stop-opacity="0"/><stop offset=".1" stop-color="${k}" stop-opacity=".82"/><stop offset=".9" stop-color="${k}" stop-opacity=".82"/><stop offset="1" stop-color="${k}" stop-opacity="0"/></linearGradient></defs>
<rect x="${CONTENT_LEFT - 70}" y="44" width="${CONTENT_RIGHT - CONTENT_LEFT + 140}" height="286" fill="url(#scrim)"/>`;
}

function bannerSvg() {
  const body = [circuitBoard({ width: WIDTH, height: HEIGHT, avoid: CLEAR_AREAS }), scrim(), textBlock(), skillRow(), sidePanel(), chromeBars()].join("\n");
  return svgDocument({ width: WIDTH, height: HEIGHT, fonts: ["display", "mono"], body, title: `${HEADLINE.join(" ")}: ${config.headerRole}` });
}

// Chrome renders the SVG at 1x (LinkedIn's size) and 2x (sharper on high-density screens).
function renderPng(svgPath, pngPath, scale) {
  execFileSync("google-chrome", ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--force-device-scale-factor=${scale}`, `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${pngPath}`, svgPath], { stdio: "ignore" });
}

mkdirSync(OUT_DIR, { recursive: true });
const svgPath = new URL("banner.svg", OUT_DIR);
writeFileSync(svgPath, bannerSvg());
renderPng(svgPath.href, fileURLToPath(new URL("banner.png", OUT_DIR)), 1);
renderPng(svgPath.href, fileURLToPath(new URL("banner@2x.png", OUT_DIR)), 2);
console.log("Wrote linkedin/banner.svg, banner.png and banner@2x.png");
