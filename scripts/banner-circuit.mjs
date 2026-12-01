// The ahkOS CIRCUIT wallpaper (ahkos lib/wall/walls.ts) redrawn as SVG: grid-routed traces with 45 degree bends,
// pads, faint part labels and data pulses with fading glowing trails, frozen mid-flight.
import { color, escapeXml } from "./svg.mjs";

// Same generator as the wallpaper, so a seed gives the same board.
export function rng(seed) {
  let state = seed >>> 0 || 1;
  return () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
}

const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

// Hex colour with an alpha channel, like the wallpaper's ca() helper.
function alpha(name, opacity) {
  const hex = color(name).replace("#", "");
  return `rgba(${parseInt(hex.slice(0, 2), 16)},${parseInt(hex.slice(2, 4), 16)},${parseInt(hex.slice(4, 6), 16)},${opacity})`;
}

// Drops collinear points and converts grid cells to pixels, measuring the length as it goes.
function toRoute(cells, cell) {
  const points = [];
  cells.forEach((p, i) => {
    if (i > 0 && i < cells.length - 1) {
      const a = cells[i - 1];
      const b = cells[i + 1];
      if (p[0] - a[0] === b[0] - p[0] && p[1] - a[1] === b[1] - p[1]) return;
    }
    points.push([p[0] * cell, p[1] * cell]);
  });
  const acc = [0];
  for (let i = 1; i < points.length; i++) acc.push(acc[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, length: acc[acc.length - 1], acc };
}

// Grows one trace from a random free cell, turning 45 degrees now and then and never crossing another trace.
function growTrace(rnd, cols, rows, occupied, maxLen) {
  const free = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !occupied[y * cols + x];
  let x = (rnd() * cols) | 0;
  let y = (rnd() * rows) | 0;
  if (!free(x, y)) return null;
  let d = ((rnd() * 4) | 0) * 2;
  const cells = [[x, y]];
  occupied[y * cols + x] = 1;
  const len = 4 + ((rnd() * maxLen) | 0);
  for (let i = 0; i < len; i++) {
    if (rnd() < 0.18) d = (d + (rnd() < 0.5 ? 1 : 7)) % 8;
    const [dx, dy] = DIRS[d];
    if (!free(x + dx, y + dy)) {
      d = (d + (rnd() < 0.5 ? 2 : 6)) % 8;
      const [ex, ey] = DIRS[d];
      if (!free(x + ex, y + ey)) break;
      x += ex;
      y += ey;
    } else {
      x += dx;
      y += dy;
    }
    occupied[y * cols + x] = 1;
    cells.push([x, y]);
  }
  return cells.length > 3 ? cells : null;
}

function routes(width, height, cell, count, rnd, maxLen = 26) {
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const occupied = new Uint8Array(cols * rows);
  const out = [];
  for (let k = 0; k < count; k++) {
    const cells = growTrace(rnd, cols, rows, occupied, maxLen);
    if (cells) out.push(toRoute(cells, cell));
  }
  return out;
}

// Point at distance s along a route.
function pointAt(route, s) {
  const { points, acc } = route;
  const d = Math.max(0, Math.min(route.length, s));
  let i = 1;
  while (i < acc.length - 1 && acc[i] < d) i++;
  const t = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
  return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
}

const fixed = (n) => n.toFixed(1);

const TRACE_COLORS = ["grn", "blu", "vio", "grn", "red", "blu", "yel"];
const pathOf = (points) => "M" + points.map(([x, y]) => `${x} ${y}`).join("L");

// Main traces in the wallpaper style; every 9th one is "powered": brighter, glowing, with a lit end pad.
function traceSvg(route, i) {
  const accent = TRACE_COLORS[i % TRACE_COLORS.length];
  const powered = i % 9 === 4;
  const stroke = alpha(accent, powered ? 0.55 : accent === "grn" || accent === "blu" ? 0.22 : 0.2);
  const [sx, sy] = route.points[0];
  const [ex, ey] = route.points[route.points.length - 1];
  const line = `<path d="${pathOf(route.points)}" fill="none" stroke="${stroke}" stroke-width="${i % 5 === 0 ? 2.4 : 1.4}" stroke-linejoin="round"${powered ? ' filter="url(#traceGlow)"' : ""}/>`;
  const endPad = powered
    ? `<circle cx="${ex}" cy="${ey}" r="5" fill="${color("k")}" stroke="${color(accent)}" stroke-width="1.6" filter="url(#traceGlow)"/><circle cx="${ex}" cy="${ey}" r="1.8" fill="${color(accent)}"/>`
    : `<circle cx="${ex}" cy="${ey}" r="3.5" fill="${color("k")}" stroke="${stroke}" stroke-width="1.4"/>`;
  return `${line}\n${endPad}<circle cx="${sx}" cy="${sy}" r="2" fill="none" stroke="${stroke}" stroke-width="1.4"/>`;
}

// Fine micro-traces on a half-size grid that fill the gaps between the main traces.
function microTraces(list) {
  return list
    .map((route, i) => `<path d="${pathOf(route.points)}" fill="none" stroke="${alpha(i % 4 === 0 ? "vio" : "w", 0.07)}" stroke-width=".8"/>`)
    .join("\n");
}

// One pulse: 8 segments behind a white head, each fainter and thinner, glowing in the pulse colour.
function pulseSvg(route, s, tail, accent) {
  const c = color(accent);
  const parts = [];
  for (let i = 0; i < 8; i++) {
    const [ax, ay] = pointAt(route, s - (tail * i) / 8);
    const [bx, by] = pointAt(route, s - (tail * (i + 1)) / 8);
    parts.push(`<line x1="${fixed(ax)}" y1="${fixed(ay)}" x2="${fixed(bx)}" y2="${fixed(by)}" stroke="${c}" stroke-opacity="${(1 - i / 8).toFixed(3)}" stroke-width="${fixed(2.6 - i * 0.2)}" stroke-linecap="round"/>`);
  }
  const [hx, hy] = pointAt(route, s);
  return `<g filter="url(#pulseGlow)">${parts.join("")}</g><circle cx="${fixed(hx)}" cy="${fixed(hy)}" r="2.2" fill="${c}"/>`;
}

// A small grid of vias (plated holes).
function viaCluster(x, y, cols, rows, accent) {
  const c = alpha(accent, 0.35);
  const holes = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) holes.push(`<circle cx="${x + q * 9}" cy="${y + r * 9}" r="2" fill="${color("k")}" stroke="${c}" stroke-width="1"/>`);
  return holes.join("");
}

// A pin header: a row of square pads, each with a hole.
function pinHeader(x, y, count, accent) {
  const c = alpha(accent, 0.4);
  const pins = [];
  for (let i = 0; i < count; i++) pins.push(`<rect x="${x + i * 11}" y="${y}" width="8" height="8" fill="none" stroke="${c}"/><circle cx="${x + i * 11 + 4}" cy="${y + 4}" r="1.3" fill="${c}"/>`);
  return `<rect x="${x - 4}" y="${y - 4}" width="${count * 11 + 5}" height="16" fill="none" stroke="${alpha("w", 0.1)}"/>${pins.join("")}`;
}

// A surface-mount resistor: two pads and a body between them.
function resistor(x, y, vertical, accent) {
  const c = alpha(accent, 0.45);
  return vertical
    ? `<rect x="${x}" y="${y}" width="7" height="5" fill="${c}"/><rect x="${x + 1}" y="${y + 6}" width="5" height="8" fill="none" stroke="${alpha("w", 0.25)}"/><rect x="${x}" y="${y + 15}" width="7" height="5" fill="${c}"/>`
    : `<rect x="${x}" y="${y}" width="5" height="7" fill="${c}"/><rect x="${x + 6}" y="${y + 1}" width="8" height="5" fill="none" stroke="${alpha("w", 0.25)}"/><rect x="${x + 15}" y="${y}" width="5" height="7" fill="${c}"/>`;
}

// Scatters vias, pin headers and resistors on the 22px grid, outside the clear areas.
function boardDetails(rnd, width, height, avoid) {
  const parts = [];
  const accents = ["grn", "blu", "vio", "red", "yel"];
  for (let i = 0; i < 46; i++) {
    const x = Math.round((rnd() * (width - 80)) / 22) * 22 + 6;
    const y = Math.round((rnd() * (height - 80)) / 22) * 22 + 40;
    const accent = accents[i % accents.length];
    if (covered(x, y, avoid) || covered(x + 60, y + 20, avoid) || y > height - 50) continue;
    if (i % 3 === 0) parts.push(viaCluster(x, y, 2 + (i % 3), 2, accent));
    else if (i % 3 === 1) parts.push(resistor(x, y, i % 2 === 0, accent));
    else if (i % 7 === 2) parts.push(pinHeader(x, y, 4 + (i % 4), accent));
  }
  return parts.join("\n");
}

// True when (x, y) falls in one of the boxes kept clear for text and the insignia.
const covered = (x, y, avoid) => avoid.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);

function partLabels(rnd, width, height, count, avoid) {
  const labels = [];
  for (let i = 0; i < count; i++) {
    const text = ["R" + ((rnd() * 90) | 0), "C" + ((rnd() * 40) | 0), "0x" + ((rnd() * 4095) | 0).toString(16).toUpperCase(), "GND", "VCC"][i % 5];
    const x = rnd() * width;
    const y = rnd() * height;
    if (covered(x, y, avoid) || covered(x + 30, y, avoid)) continue;
    labels.push(`<text x="${fixed(x)}" y="${fixed(y)}" class="mono" font-size="10" fill="${alpha("w", 0.16)}">${escapeXml(text)}</text>`);
  }
  return labels.join("");
}

// Points along a trail, used to keep trails from touching each other.
function trailSamples(route, s, tail) {
  return Array.from({ length: 10 }, (_, i) => pointAt(route, s - (tail * i) / 9));
}

const tooClose = (samples, placed) => samples.some(([x, y]) => placed.some(([px, py]) => Math.hypot(x - px, y - py) < 16));

// Pulses placed where they can be seen: at most one per trace, heads outside the avoided boxes, trails never touching.
function visiblePulses(rnd, list, count, avoid) {
  const colors = ["grn", "blu", "vio", "red", "yel", "blu"];
  const pulses = [];
  const placed = [];
  const used = new Set();
  for (let k = 0; k < list.length && pulses.length < count; k++) {
    const index = (k * 7) % list.length;
    const route = list[index];
    if (used.has(index) || route.length < 130) continue;
    const tail = 70 + Math.round(rnd() * 50);
    for (let attempt = 0; attempt < 4; attempt++) {
      const s = tail + rnd() * Math.max(0, route.length - tail);
      const [hx, hy] = pointAt(route, s);
      const samples = trailSamples(route, s, tail);
      if (covered(hx, hy, avoid) || tooClose(samples, placed)) continue;
      pulses.push(pulseSvg(route, s, tail, colors[pulses.length % colors.length]));
      placed.push(...samples);
      used.add(index);
      break;
    }
  }
  return pulses.join("\n");
}

// The whole board. The wallpaper's 260 traces for a 1440x900 screen are scaled to this size.
export function circuitBoard({ width, height, seed = 7, pulseCount = 34, avoid = [] }) {
  const rnd = rng(seed);
  const area = (width * height) / (1440 * 900);
  const micro = microTraces(routes(width, height, 11, Math.round(520 * area), rnd, 14));
  const list = routes(width, height, 22, Math.round(360 * area), rnd);
  const traces = list.map(traceSvg).join("\n");
  const details = boardDetails(rnd, width, height, avoid);
  const labels = partLabels(rnd, width, height, Math.round(40 * area), avoid);
  const pulses = visiblePulses(rnd, list, pulseCount, avoid);
  const defs = `<defs><radialGradient id="boardBg" cx=".6" cy=".45" r=".8"><stop offset="0" stop-color="${alpha("w", 0.03)}"/><stop offset="1" stop-color="${alpha("w", 0)}"/></radialGradient>
<filter id="traceGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="pulseGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  return `${defs}<rect width="${width}" height="${height}" fill="${color("k")}"/><rect width="${width}" height="${height}" fill="url(#boardBg)"/>
${micro}
${traces}
${details}
${labels}
${pulses}`;
}
