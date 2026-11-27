// Section headings and link buttons.
import { color, cutCorners, escapeXml, svgDocument, textWidth } from "../svg.mjs";

const WIDTH = 900;

// "// C:\PROJECTS" kicker over a large title, like the top of every ahkOS app window.
export function sectionSvg(kicker, title, accent = "grn") {
  const c = color(accent);
  const titleWidth = textWidth(title, "tektur-700", 28) + 12;
  const ticks = Array.from({ length: 6 }, (_, i) => `<polygon points="${WIDTH - 90 + i * 12},44 ${WIDTH - 82 + i * 12},44 ${WIDTH - 88 + i * 12},56 ${WIDTH - 96 + i * 12},56" fill="${c}" fill-opacity="${0.25 + i * 0.12}"/>`).join("");
  // dark background so it reads on GitHub's light theme too
  const body = `<rect width="${WIDTH}" height="66" fill="${color("k")}"/>
<text x="14" y="22" class="mo" font-size="13" letter-spacing="3" fill="${color("red")}">${escapeXml(kicker)}</text>
<text x="12" y="56" class="tk" font-weight="700" font-size="28" fill="${color("w")}">${escapeXml(title)}</text>
<line x1="${titleWidth + 18}" y1="50" x2="${WIDTH - 104}" y2="50" stroke="${c}" stroke-opacity=".4"/>
<rect class="run" x="${titleWidth + 18}" y="49" width="60" height="3" fill="${c}"/>${ticks}`;
  const span = WIDTH - 104 - titleWidth - 18 - 60;
  const css = `.run{animation:run 4s ease-in-out infinite alternate}@keyframes run{to{transform:translateX(${Math.max(0, span)}px)}}`;
  return svgDocument({ width: WIDTH, height: 66, fonts: ["tektur-700", "mono-400"], css, body, title });
}

// One clickable-looking button; the README wraps it in a link.
export function buttonSvg(label, accent) {
  const c = color(accent);
  const width = Math.round(textWidth(label, "tektur-700", 14, 1.5) + 56);
  const height = 42;
  const body = `<polygon points="${cutCorners(1, 1, width - 2, height - 2, 10)}" fill="${color("k")}"/>
<polygon points="${cutCorners(1, 1, width - 2, height - 2, 10)}" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-width="1.5"/>
<clipPath id="btn"><polygon points="${cutCorners(1, 1, width - 2, height - 2, 10)}"/></clipPath>
<g clip-path="url(#btn)"><polygon class="sh" points="0,0 18,0 4,${height} -14,${height}" fill="${c}" fill-opacity=".25"/></g>
<text x="16" y="27" class="mo" font-size="14" fill="${c}">▸</text>
<text x="34" y="27" class="tk" font-weight="700" font-size="14" letter-spacing="1.5" fill="${c}">${escapeXml(label)}</text>`;
  const css = `.sh{animation:sh 3.5s ease-in-out infinite}@keyframes sh{0%,60%{transform:translateX(0)}100%{transform:translateX(${width + 20}px)}}`;
  return svgDocument({ width, height, fonts: ["tektur-700", "mono-400"], css, body, title: label });
}
