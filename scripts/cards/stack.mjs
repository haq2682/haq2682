// Tech stack panel (grouped like the Skill Tree) and the experience timeline.
import { backdrop, chipRows, color, escapeXml, frame, scanCss, svgDocument, wrapText } from "../svg.mjs";
import { topSkills } from "./capabilities.mjs";

const WIDTH = 900;
const LABEL_WIDTH = 210;

function groupRow(group, skills, y) {
  const c = color(group.color);
  const chips = chipRows(LABEL_WIDTH + 30, y, WIDTH - LABEL_WIDTH - 56, topSkills(skills, group.id, 12), group.color, 10.5, 5);
  const label = `<text x="26" y="${y + 16}" class="tk" font-weight="700" font-size="15" fill="${c}">${escapeXml(group.name.toUpperCase())}</text>
<rect class="bar" x="26" y="${y + 26}" width="150" height="3" fill="${c}" fill-opacity=".6"/>`;
  return { svg: label + chips.svg, height: Math.max(40, chips.height) };
}

export function stackSvg({ groups, skills }, config) {
  const shown = config.stackGroups.map((id) => groups.find((group) => group.id === id)).filter(Boolean);
  let y = 28;
  const rows = [];
  for (const group of shown) {
    const row = groupRow(group, skills, y);
    rows.push(row.svg, `<line x1="26" y1="${y + row.height + 13}" x2="${WIDTH - 26}" y2="${y + row.height + 13}" stroke="${color("w")}" stroke-opacity=".07"/>`);
    y += row.height + 26;
  }
  const height = y + 6;
  const css = `${scanCss(height)}.bar{transform-origin:26px 0;animation:bar 1.6s ease-out both}@keyframes bar{from{transform:scaleX(0)}}`;
  const body = `${backdrop(WIDTH, height)}${frame(0, 0, WIDTH, height, "grn")}${rows.join("\n")}`;
  return svgDocument({ width: WIDTH, height, fonts: ["tektur-700", "mono-400"], css, body, title: "Tech stack grouped by skill area" });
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
  return wrapText(plainText(entry.description), "chakra-400", 14.5, WIDTH - 140, 3);
}

function entryHeight(entry) {
  return 74 + experienceLines(entry).length * 20;
}

function experienceEntry(entry, y, isLast) {
  const c = color(entry.color || "grn");
  const height = entryHeight(entry);
  const lines = experienceLines(entry)
    .map((line, i) => `<text x="74" y="${y + 70 + i * 20}" class="ch" font-size="14.5" fill="${color("w")}" fill-opacity=".78">${escapeXml(line)}</text>`)
    .join("\n");
  const rail = isLast ? "" : `<line x1="40" y1="${y + 22}" x2="40" y2="${y + height}" stroke="${c}" stroke-opacity=".35" stroke-width="2"/>`;
  return `${rail}<polygon points="40,${y + 2} 50,${y + 12} 40,${y + 22} 30,${y + 12}" fill="${c}"/>
<text x="74" y="${y + 18}" class="tk" font-weight="700" font-size="19" fill="${color("w")}">${escapeXml(entry.org)}</text>
<text x="${WIDTH - 26}" y="${y + 18}" text-anchor="end" class="mo" font-size="12" letter-spacing="1.5" fill="${color("w")}" fill-opacity=".6">${escapeXml(String(entry.period).toUpperCase())}</text>
<text x="74" y="${y + 42}" class="ch" font-weight="600" font-size="15" fill="${c}">${escapeXml(entry.role)}</text>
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
  return svgDocument({ width: WIDTH, height, fonts: ["tektur-700", "chakra-400", "chakra-600", "mono-400"], css: scanCss(height), body, title: "Experience: " + experience.map((e) => `${e.role} at ${e.org}`).join("; ") });
}
