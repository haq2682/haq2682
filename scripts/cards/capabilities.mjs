// "What I deliver": four capability cards, each with the top Skill Tree skills of its group.
import { backdrop, color, escapeXml, fitFontSize, frame, limitedChipRows, scanCss, svgDocument } from "../svg.mjs";

const WIDTH = 900;
const CARD_WIDTH = 438;
const CARD_HEIGHT = 236;
const GAP = 24;

// Highest-ranked skills of a Skill Tree group.
export function topSkills(skills, groupId, count) {
  return skills
    .filter((skill) => skill.group_id === groupId)
    .sort((a, b) => b.rank - a.rank || a.sort - b.sort)
    .slice(0, count)
    .map((skill) => skill.name);
}

function card(capability, index, skills) {
  const x = (index % 2) * (CARD_WIDTH + GAP);
  const y = Math.floor(index / 2) * (CARD_HEIGHT + GAP);
  const c = color(capability.color);
  const lines = capability.lines
    .map((line, i) => `<text x="${x + 22}" y="${y + 84 + i * 25}" class="body" font-size="${fitFontSize("▸ " + line, "body-400", 15.5, CARD_WIDTH - 44)}" fill="${color("w")}" fill-opacity=".88"><tspan fill="${c}">▸ </tspan>${escapeXml(line)}</text>`)
    .join("\n");
  const chips = limitedChipRows(x + 22, y + 160, CARD_WIDTH - 44, topSkills(skills, capability.group, 6), capability.color, 11, 6, 2);
  const titleSize = fitFontSize(capability.title, "display", 20, CARD_WIDTH - 44);
  return `${frame(x, y, CARD_WIDTH, CARD_HEIGHT, capability.color)}
<text x="${x + 22}" y="${y + 32}" class="mono" font-size="11.5" letter-spacing="2.5" fill="${c}" fill-opacity=".75">CAP-0${index + 1} · 0x${(index + 1) * 37}</text>
<text x="${x + 22}" y="${y + 58}" class="disp" font-weight="700" font-size="${titleSize}" fill="${c}">${escapeXml(capability.title)}</text>
${lines}
${chips.svg}`;
}

export function capabilitiesSvg({ skills }, config) {
  const rows = Math.ceil(config.capabilities.length / 2);
  const height = rows * CARD_HEIGHT + (rows - 1) * GAP;
  const body = backdrop(WIDTH, height) + config.capabilities.map((capability, i) => card(capability, i, skills)).join("\n");
  return svgDocument({ width: WIDTH, height, fonts: ["display", "body-400", "mono"], css: scanCss(height), body, title: "What I deliver" });
}
