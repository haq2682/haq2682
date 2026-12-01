// Project cards: a large card per featured project and a compact list of work in progress.
import { backdrop, chip, color, escapeXml, fitFontSize, frame, limitedChipRows, scanCss, svgDocument, wrapText } from "../svg.mjs";

const WIDTH = 900;
const STATUS_COLORS = { LIVE: "grn", "IN DEVELOPMENT": "yel", PLANNED: "blu" };

const platformLabel = (type) => ({ mobile: "MOBILE APP", desktop: "DESKTOP APP" })[type] || "WEB APP";
const statusColor = (status) => STATUS_COLORS[status] || "vio";

// A title shrunk to fit one line, cut short with "..." if it is still too long at the smallest size.
function fittedTitle(title, size, maxWidth) {
  const fitted = fitFontSize(title, "display", size, maxWidth, 0, size * 0.7);
  return { size: fitted, text: wrapText(title, "display", fitted, maxWidth, 1)[0] || "" };
}

function screenshot(project, x, y, w, h) {
  const c = color(project.color);
  const art = project.thumbnail
    ? `<image href="${project.thumbnail}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#shot-${project.id})"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity=".08"/><text x="${x + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" class="disp" font-weight="700" font-size="24" fill="${c}">${escapeXml(project.title.toUpperCase())}</text>`;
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
  const summary = wrapText(project.summary, "body-400", 15, textWidth, 3)
    .map((line, i) => `<text x="${textX}" y="${132 + i * 21}" class="body" font-size="15" fill="${color("w")}" fill-opacity=".85">${escapeXml(line)}</text>`)
    .join("\n");
  const status = chip(textX, 74, project.status, statusColor(project.status), 11);
  const chips = limitedChipRows(textX, 132 + 3 * 21 - 8, textWidth, project.skills, "blu", 10.5, 5, 2);
  const title = fittedTitle(project.title, 26, textWidth);
  const kicker = `${platformLabel(project.type)} · ${(project.categories || []).join(" / ").replace(/-/g, " ").toUpperCase()}`;
  const body = `${backdrop(WIDTH, height, project.color)}
${frame(0, 0, WIDTH, height, project.color)}
${screenshot(project, 26, 24, 368, 222)}
<text x="${textX}" y="34" class="mono" font-size="${fitFontSize(kicker, "mono", 11.5, textWidth, 2.5)}" letter-spacing="2.5" fill="${c}">${escapeXml(kicker)}</text>
<text x="${textX}" y="64" class="disp" font-weight="700" font-size="${title.size}" fill="${color("w")}">${escapeXml(title.text)}</text>
${status.svg}
${summary}
${chips.svg}
${linkLabel ? `<text x="${WIDTH - 24}" y="${height - 16}" text-anchor="end" class="mono" font-size="12" letter-spacing="2" fill="${c}">${escapeXml(linkLabel)} ▸</text>` : ""}`;
  const css = `${scanCss(height)}.sweep{animation:sw 3.2s linear infinite}@keyframes sw{to{transform:translateY(219px)}}`;
  return svgDocument({ width: WIDTH, height, fonts: ["display", "body-400", "mono"], css, body, title: `${project.title}: ${project.summary}` });
}

function buildingRow(project, y) {
  const status = chip(24, y + 18, project.status, statusColor(project.status), 10.5);
  const summary = wrapText(project.summary, "body-400", 14.5, WIDTH - 260, 2)
    .map((line, i) => `<text x="230" y="${y + 62 + i * 20}" class="body" font-size="14.5" fill="${color("w")}" fill-opacity=".82">${escapeXml(line)}</text>`)
    .join("\n");
  const chips = limitedChipRows(230, y + 96, WIDTH - 260, project.skills, "vio", 10, 5, 1);
  const title = fittedTitle(project.title, 21, WIDTH - 260);
  return `<line x1="24" y1="${y}" x2="${WIDTH - 24}" y2="${y}" stroke="${color("w")}" stroke-opacity=".08"/>
${status.svg}
<text x="24" y="${y + 66}" class="mono" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".5">${escapeXml(platformLabel(project.type))}</text>
<text x="230" y="${y + 38}" class="disp" font-weight="700" font-size="${title.size}" fill="${color(project.color)}">${escapeXml(title.text)}</text>
${summary}
${chips.svg}`;
}

export function buildingSvg(projects) {
  const rowHeight = 136;
  const height = projects.length * rowHeight + 30;
  const rows = projects.map((project, i) => buildingRow(project, 14 + i * rowHeight)).join("\n");
  const body = `${backdrop(WIDTH, height, "vio")}${frame(0, 0, WIDTH, height, "vio")}${rows}`;
  return svgDocument({ width: WIDTH, height, fonts: ["display", "body-400", "mono"], css: scanCss(height), body, title: "Currently building: " + projects.map((p) => p.title).join(", ") });
}
