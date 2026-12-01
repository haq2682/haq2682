// Boot-style header: insignia, glitching name, typed role line, status chip and location.
import { readFileSync } from "node:fs";
import { backdrop, chip, color, escapeXml, fitFontSize, scanCss, svgDocument, textWidth, wrapText } from "../svg.mjs";

const WIDTH = 900;
const HEIGHT = 330;
const TEXT_WIDTH = WIDTH - 330 - 26;
const INSIGNIA = "data:image/png;base64," + readFileSync(new URL("../../assets/insignia.png", import.meta.url)).toString("base64");

const css = `${scanCss(HEIGHT)}
.g1{animation:g1 3.4s steps(1) infinite}.g2{animation:g2 3.4s steps(1) infinite}
@keyframes g1{0%,88%,100%{opacity:0}89%{opacity:.85;transform:translate(-4px,1px)}92%{opacity:.85;transform:translate(3px,-2px)}95%{opacity:0}}
@keyframes g2{0%,89%,100%{opacity:0}90%{opacity:.85;transform:translate(4px,-1px)}93%{opacity:.85;transform:translate(-3px,2px)}96%{opacity:0}}
.ins{animation:ins 5s ease-in-out infinite}@keyframes ins{0%,100%{opacity:1}50%{opacity:.82}96%{opacity:1}97%{opacity:.3}98%{opacity:1}}
.dot{animation:dot 1.6s ease-in-out infinite}@keyframes dot{50%{opacity:.25}}
.cur{animation:cur 1s steps(1) infinite}@keyframes cur{50%{opacity:0}}
.type{transform-origin:330px 0;animation:type 2.2s steps(26) .4s both}@keyframes type{from{transform:scaleX(0)}}`;

function topBar(profile) {
  const grn = color("grn");
  return `<polygon points="0,0 120,0 104,26 0,26" fill="${grn}"/>
<text x="14" y="18" class="disp" font-weight="900" font-size="15" fill="${color("k")}">ahkOS</text>
<text x="124" y="18" class="mono" font-size="13" letter-spacing="2" fill="${grn}">//// GITHUB.PROFILE</text>
<text x="${WIDTH - 16}" y="18" text-anchor="end" class="mono" font-size="13" letter-spacing="2" fill="${color("w")}" fill-opacity=".6">${escapeXml(profile.handle || "ahk").toUpperCase()} · SESSION ACTIVE</text>
<line x1="0" y1="26" x2="${WIDTH}" y2="26" stroke="${grn}" stroke-opacity=".35"/>`;
}

function insignia() {
  return `<defs><mask id="ins"><image href="${INSIGNIA}" x="28" y="86" width="270" height="155"/></mask>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g class="ins" filter="url(#glow)"><rect x="28" y="86" width="270" height="155" fill="${color("grn")}" mask="url(#ins)"/></g>`;
}

function nameBlock(name) {
  const upper = name.toUpperCase();
  const text = escapeXml(upper);
  const attrs = `x="330" y="128" font-weight="900" font-size="${fitFontSize(upper, "display", 44, TEXT_WIDTH)}"`;
  return `<text ${attrs} fill="${color("red")}" class="disp g1">${text}</text>
<text ${attrs} fill="${color("blu")}" class="disp g2">${text}</text>
<text ${attrs} fill="${color("w")}" class="disp">${text}</text>`;
}

// The role line types itself out once, then a cursor keeps blinking at its end.
function roleLine(role) {
  const size = fitFontSize(role, "mono", 16, TEXT_WIDTH - 20, 1.5);
  const width = Math.ceil(textWidth(role, "mono", size, 1.5) * 1.03) + 6;
  return `<clipPath id="type"><rect class="type" x="330" y="140" width="${width + 4}" height="30"/></clipPath>
<text x="330" y="162" class="mono" font-size="${size}" letter-spacing="1.5" fill="${color("grn")}" clip-path="url(#type)">${escapeXml(role)}</text>
<rect class="cur" x="${334 + width}" y="148" width="9" height="17" fill="${color("grn")}"/>`;
}

function statusRow(profile, timeZone) {
  const status = chip(330, 238, profile.status || "Open to opportunities", "grn", 13);
  const dot = `<circle class="dot" cx="${330 + status.width + 14}" cy="250" r="5" fill="${color("grn")}"/>`;
  const years = profile.years ? `${profile.years} YRS EXPERIENCE` : "";
  const meta = [profile.location, timeZone, years, "REMOTE READY"].filter(Boolean).map((item) => String(item).toUpperCase());
  const metaText = meta.join("  ◆  ");
  const size = fitFontSize(metaText, "mono", 12.5, TEXT_WIDTH, 1.2);
  return `${status.svg}${dot}
<text x="330" y="292" class="mono" font-size="${size}" letter-spacing="1.2" fill="${color("w")}" fill-opacity=".62">${escapeXml(metaText)}</text>`;
}

function footerLine() {
  const bars = Array.from({ length: 22 }, (_, i) => `<rect x="${16 + i * 4}" y="314" width="${i % 3 ? 1.5 : 2.5}" height="8" fill="${color("w")}" fill-opacity=".35"/>`).join("");
  return `<line x1="0" y1="306" x2="${WIDTH}" y2="306" stroke="${color("grn")}" stroke-opacity=".25"/>${bars}
<text x="${WIDTH - 16}" y="322" text-anchor="end" class="mono" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".4">WIN_01 // ${WIDTH}x${HEIGHT}</text>`;
}

export function headerSvg({ profile }, config) {
  const headline = wrapText(profile.role || "", "body-400", 17, TEXT_WIDTH, 2)
    .map((line, i) => `<text x="330" y="${200 + i * 22}" class="body" font-size="17" fill="${color("w")}" fill-opacity=".85">${escapeXml(line)}</text>`)
    .join("\n");
  const body = [backdrop(WIDTH, HEIGHT), topBar(profile), insignia(), `<text x="330" y="76" class="mono" font-size="13" letter-spacing="3" fill="${color("red")}">// OPERATOR PROFILE</text>`, nameBlock(profile.name), roleLine(config.headerRole), headline, statusRow(profile, config.timeZone), footerLine()].join("\n");
  return svgDocument({ width: WIDTH, height: HEIGHT, fonts: ["display", "body-400", "mono"], css, body, title: `${profile.name}: ${config.headerRole}` });
}
