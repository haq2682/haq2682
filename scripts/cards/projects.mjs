// Project cards: a large card per featured project and a compact list of work in progress.
import { backdrop, chip, chipRows, color, escapeXml, frame, scanCss, svgDocument, wrapText } from "../svg.mjs";

const WIDTH = 900;
const MAX_CHIPS = 10;
const STATUS_COLORS = { LIVE: "grn", "IN DEVELOPMENT": "yel", PLANNED: "blu" };

const platformLabel = (type) => ({ mobile: "MOBILE APP", desktop: "DESKTOP APP" })[type] || "WEB APP";
const statusColor = (status) => STATUS_COLORS[status] || "vio";

// First 10 skills, then a "+N MORE" chip, matching the Projects app.
function skillChips(skills) {
  return skills.length > MAX_CHIPS ? [...skills.slice(0, MAX_CHIPS), `+${skills.length - MAX_CHIPS} more`] : skills;
}

function screenshot(project, x, y, w, h) {
  const c = color(project.color);
  const art = project.thumbnail
    ? `<image href="${project.thumbnail}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#shot-${project.id})"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity=".08"/><text x="${x + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" class="tk" font-weight="700" font-size="24" fill="${c}">${escapeXml(project.title.toUpperCase())}</text>`;
  return `<clipPath id="shot-${project.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
${art}
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-opacity=".6"/>
<path d="M${x - 6} ${y + 18}V${y - 6}H${x + 18} M${x + w + 6} ${y + h - 18}V${y + h + 6}H${x + w - 18}" fill="none" stroke="${c}" stroke-width="2"/>
<rect class="sweep" x="${x}" y="${y}" width="${w}" height="3" fill="${c}" fill-opacity=".7" clip-path="url(#shot-${project.id})"/>`;
}

export function projectCardSvg(project, linkLabel) {
  const height = 270;
  const c = color(project.color);
  const textX = 420;
  const textWidth = WIDTH - textX - 26;
  const summary = wrapText(project.summary, "chakra-400", 15, textWidth, 3)
    .map((line, i) => `<text x="${textX}" y="${132 + i * 21}" class="ch" font-size="15" fill="${color("w")}" fill-opacity=".85">${escapeXml(line)}</text>`)
    .join("\n");
  const status = chip(textX, 74, project.status, statusColor(project.status), 11);
  const chips = chipRows(textX, 132 + 3 * 21 - 4, textWidth, skillChips(project.skills), "blu", 10.5, 5);
  const body = `${backdrop(WIDTH, height, project.color)}
${frame(0, 0, WIDTH, height, project.color)}
${screenshot(project, 26, 24, 368, 222)}
<text x="${textX}" y="34" class="mo" font-size="11.5" letter-spacing="2.5" fill="${c}">${escapeXml(platformLabel(project.type))} · ${escapeXml((project.categories || []).join(" / ").replace(/-/g, " ").toUpperCase())}</text>
<text x="${textX}" y="64" class="tk" font-weight="700" font-size="26" fill="${color("w")}">${escapeXml(project.title)}</text>
${status.svg}
${summary}
${chips.svg}
${linkLabel ? `<text x="${WIDTH - 24}" y="${height - 16}" text-anchor="end" class="mo" font-size="12" letter-spacing="2" fill="${c}">${escapeXml(linkLabel)} ▸</text>` : ""}`;
  const css = `${scanCss(height)}.sweep{animation:sw 3.2s linear infinite}@keyframes sw{to{transform:translateY(219px)}}`;
  return svgDocument({ width: WIDTH, height, fonts: ["tektur-700", "chakra-400", "mono-400"], css, body, title: `${project.title}: ${project.summary}` });
}

function buildingRow(project, y) {
  const status = chip(24, y + 18, project.status, statusColor(project.status), 10.5);
  const summary = wrapText(project.summary, "chakra-400", 14.5, WIDTH - 260, 2)
    .map((line, i) => `<text x="230" y="${y + 62 + i * 20}" class="ch" font-size="14.5" fill="${color("w")}" fill-opacity=".82">${escapeXml(line)}</text>`)
    .join("\n");
  const chips = chipRows(230, y + 96, WIDTH - 260, skillChips(project.skills).slice(0, 8), "vio", 10, 5);
  return `<line x1="24" y1="${y}" x2="${WIDTH - 24}" y2="${y}" stroke="${color("w")}" stroke-opacity=".08"/>
${status.svg}
<text x="24" y="${y + 66}" class="mo" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".5">${escapeXml(platformLabel(project.type))}</text>
<text x="230" y="${y + 38}" class="tk" font-weight="700" font-size="21" fill="${color(project.color)}">${escapeXml(project.title)}</text>
${summary}
${chips.svg}`;
}

export function buildingSvg(projects) {
  const rowHeight = 136;
  const height = projects.length * rowHeight + 30;
  const rows = projects.map((project, i) => buildingRow(project, 14 + i * rowHeight)).join("\n");
  const body = `${backdrop(WIDTH, height, "vio")}${frame(0, 0, WIDTH, height, "vio")}${rows}`;
  return svgDocument({ width: WIDTH, height, fonts: ["tektur-700", "chakra-400", "mono-400"], css: scanCss(height), body, title: "Currently building: " + projects.map((p) => p.title).join(", ") });
}
