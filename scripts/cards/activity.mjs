// GitHub activity: stat tiles, a neon contribution grid and a top-languages bar.
import { backdrop, color, escapeXml, frame, svgDocument, textWidth } from "../svg.mjs";

const WIDTH = 900;
const HEIGHT = 330;
const LANGUAGE_COLORS = ["grn", "blu", "vio", "yel", "red", "w"];

function statTile(x, label, value, accent) {
  const c = color(accent);
  return `<text x="${x}" y="62" class="tk" font-weight="900" font-size="30" fill="${c}">${escapeXml(value.toLocaleString("en-US"))}</text>
<text x="${x}" y="84" class="mo" font-size="11" letter-spacing="2" fill="${color("w")}" fill-opacity=".6">${escapeXml(label)}</text>`;
}

// Intensity 0-4 from a day's count, relative to the busiest day.
function level(count, max) {
  if (!count) return 0;
  return Math.min(4, Math.ceil((count / max) * 4));
}

function contributionGrid(weeks) {
  const cell = 12;
  const gap = 3;
  const recent = weeks.slice(-56);
  const max = Math.max(1, ...recent.flat());
  const left = Math.round((WIDTH - recent.length * (cell + gap)) / 2);
  const cells = [];
  recent.forEach((days, w) =>
    days.forEach((count, d) => {
      const lv = level(count, max);
      const fill = lv ? color("grn") : color("w");
      const opacity = lv ? 0.2 + lv * 0.2 : 0.05;
      cells.push(`<rect x="${left + w * (cell + gap)}" y="${112 + d * (cell + gap)}" width="${cell}" height="${cell}" fill="${fill}" fill-opacity="${opacity}"/>`);
    }),
  );
  const gridWidth = recent.length * (cell + gap);
  const sweep = `<rect class="sweep" x="${left - 30}" y="108" width="30" height="${7 * (cell + gap) + 4}" fill="url(#sweep)"/>`;
  return { svg: cells.join("") + sweep, left, gridWidth };
}

function languageBar(languages, y) {
  const top = languages.slice(0, 6);
  const total = top.reduce((sum, [, bytes]) => sum + bytes, 0) || 1;
  let x = 26;
  let labelX = 26;
  const parts = [];
  top.forEach(([name, bytes], i) => {
    const width = ((WIDTH - 52) * bytes) / total;
    const c = color(LANGUAGE_COLORS[i]);
    parts.push(`<rect x="${x}" y="${y}" width="${Math.max(2, width - 2)}" height="8" fill="${c}"/>`);
    const label = `${name} ${Math.round((bytes / total) * 100)}%`;
    parts.push(`<rect x="${labelX}" y="${y + 24}" width="8" height="8" fill="${c}"/><text x="${labelX + 14}" y="${y + 32}" class="mo" font-size="11.5" fill="${color("w")}" fill-opacity=".75">${escapeXml(label)}</text>`);
    x += width;
    labelX += textWidth(label, "mono-400", 11.5) + 34;
  });
  return parts.join("");
}

export function activitySvg(github) {
  const grid = contributionGrid(github.weeks);
  const tiles = [
    ["CONTRIBUTIONS · 1Y", github.contributions, "grn"],
    ["COMMITS · 1Y", github.commits, "blu"],
    ["PULL REQUESTS · 1Y", github.pullRequests, "vio"],
    ["PUBLIC REPOS", github.repos, "yel"],
  ]
    .map(([label, value, accent], i) => statTile(26 + i * 218, label, value, accent))
    .join("\n");
  const defs = `<defs><linearGradient id="sweep" x1="0" x2="1"><stop offset="0" stop-color="${color("grn")}" stop-opacity="0"/><stop offset="1" stop-color="${color("grn")}" stop-opacity=".35"/></linearGradient></defs>`;
  const body = `${backdrop(WIDTH, HEIGHT)}${frame(0, 0, WIDTH, HEIGHT, "grn")}${defs}
<text x="26" y="28" class="mo" font-size="11.5" letter-spacing="2.5" fill="${color("grn")}" fill-opacity=".75">// GITHUB TELEMETRY · UPDATED DAILY</text>
${tiles}
${grid.svg}
<text x="26" y="244" class="mo" font-size="11.5" letter-spacing="2.5" fill="${color("w")}" fill-opacity=".55">TOP LANGUAGES · PUBLIC REPOS</text>
${languageBar(github.languages, 258)}`;
  const css = `.scan{display:none}.sweep{animation:sweep 5s linear infinite}@keyframes sweep{to{transform:translateX(${grid.gridWidth + 30}px)}}`;
  return svgDocument({ width: WIDTH, height: HEIGHT, fonts: ["tektur-900", "mono-400"], css, body, title: `${github.contributions} contributions in the last year across ${github.repos} public repositories` });
}
