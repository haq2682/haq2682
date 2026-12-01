// Text blocks drawn in the body font (GitHub cannot set fonts on README text): pitch, ways to work, footer lines.
import { backdrop, color, cutCorners, escapeXml, fitFontSize, frame, scanCss, svgDocument, wrapText } from "../svg.mjs";

const WIDTH = 900;
const FONTS = ["body-400", "body-600", "display", "mono"];

// Wrapped lines of text starting at (x, y); returns the markup and the y below the last line.
function paragraph(text, x, y, { font = "body-400", size = 16, lineHeight = 25, maxWidth = WIDTH - 2 * x, fill = color("w"), opacity = 0.85, anchor = "start" } = {}) {
  const weight = font === "body-600" ? 600 : 400;
  const lines = wrapText(text, font, size, maxWidth);
  const svg = lines
    .map((line, i) => `<text x="${x}" y="${y + i * lineHeight}" text-anchor="${anchor}" class="body" font-weight="${weight}" font-size="${size}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(line)}</text>`)
    .join("\n");
  return { svg, bottom: y + (lines.length - 1) * lineHeight };
}

export function briefSvg(config) {
  const lead = paragraph(config.pitch[0], 26, 44, { font: "body-600", size: 20, lineHeight: 28, opacity: 1 });
  const body = paragraph(config.pitch.slice(1).join(" "), 26, lead.bottom + 38, { size: 16, lineHeight: 25 });
  const height = body.bottom + 30;
  const content = `${backdrop(WIDTH, height)}${frame(0, 0, WIDTH, height, "grn")}
<rect x="26" y="${lead.bottom + 12}" width="90" height="2" fill="${color("grn")}"/>
${lead.svg}
${body.svg}`;
  return svgDocument({ width: WIDTH, height, fonts: FONTS, css: scanCss(height), body: content, title: config.pitch.join(" ") });
}

const ENGAGE_COLORS = ["grn", "blu", "vio", "yel"];

// One row of the ways-to-work table: a coloured name tab on the left, the description on the right.
function engagementRow([name, text], index, y) {
  const c = color(ENGAGE_COLORS[index % ENGAGE_COLORS.length]);
  const description = paragraph(text, 300, y + 34, { size: 15.5, lineHeight: 22, maxWidth: WIDTH - 340 });
  const rowHeight = Math.max(56, description.bottom - y + 22);
  const svg = `<polygon points="${cutCorners(26, y, WIDTH - 52, rowHeight, 10)}" fill="${c}" fill-opacity=".05" stroke="${c}" stroke-opacity=".35"/>
<polygon points="${cutCorners(26, y, 250, rowHeight, 10)}" fill="${c}" fill-opacity=".14"/>
<rect x="26" y="${y + 10}" width="3" height="${rowHeight - 20}" fill="${c}"/>
<text x="44" y="${y + rowHeight / 2 - 4}" class="mono" font-size="10.5" letter-spacing="2" fill="${c}" fill-opacity=".75">MODE-0${index + 1}</text>
<text x="44" y="${y + rowHeight / 2 + 15}" class="body" font-weight="600" font-size="${fitFontSize(name, "body-600", 17, 250 - 18 - 12)}" fill="${c}">${escapeXml(name)}</text>
${description.svg}`;
  return { svg, height: rowHeight };
}

export function engageSvg(config) {
  let y = 52;
  const rows = config.engagements.map((engagement, i) => {
    const row = engagementRow(engagement, i, y);
    y += row.height + 10;
    return row.svg;
  });
  const how = paragraph(config.howIWork, 26, y + 60, { size: 16, lineHeight: 25 });
  const height = how.bottom + 30;
  const content = `${backdrop(WIDTH, height, "yel")}${frame(0, 0, WIDTH, height, "yel")}
<text x="44" y="34" class="mono" font-size="11.5" letter-spacing="2.5" fill="${color("w")}" fill-opacity=".55">HOW WE CAN WORK</text>
<text x="300" y="34" class="mono" font-size="11.5" letter-spacing="2.5" fill="${color("w")}" fill-opacity=".55">WHAT YOU GET</text>
${rows.join("\n")}
<text x="26" y="${y + 30}" class="disp" font-weight="700" font-size="15" letter-spacing="1" fill="${color("yel")}">HOW I WORK</text>
${how.svg}`;
  const title = config.engagements.map(([name, text]) => `${name}: ${text}`).join(" ") + " How I work: " + config.howIWork;
  return svgDocument({ width: WIDTH, height, fonts: FONTS, css: scanCss(height), body: content, title });
}

// Centred line of text on a dark band (the footer call to action and the closing note).
export function bannerSvg(text, { size, font = "body-600", opacity = 1, accent = "grn" }) {
  const lines = paragraph(text, WIDTH / 2, size + 18, { font, size, lineHeight: size + 9, maxWidth: WIDTH - 80, opacity, anchor: "middle" });
  const height = lines.bottom + 22;
  const c = color(accent);
  const content = `<rect width="${WIDTH}" height="${height}" fill="${color("k")}"/>
<line x1="0" y1="0.5" x2="${WIDTH}" y2="0.5" stroke="${c}" stroke-opacity=".35"/><line x1="0" y1="${height - 0.5}" x2="${WIDTH}" y2="${height - 0.5}" stroke="${c}" stroke-opacity=".35"/>
${lines.svg}`;
  return svgDocument({ width: WIDTH, height, fonts: [font], body: content, title: text });
}
