// Canvas drawing for CNG Driver: a pseudo-3D road seen from behind the CNG.
// Everything is drawn in code (no images). Reads the sim, never changes it.

import { shopSigns, passengerCopy } from "@/data/games/cng-driver";
import { BAY, LANES, SIZES, VIEW, bendAt, type Sim, type Thing, type ThingKind } from "@/lib/games/cng-driver";
import { hashString } from "@/lib/random";

const LANE_M = 3;
/** Camera distance behind the CNG, in metres. */
const CAM = 7;
const INK = "#1a1325";
const WALLS = ["#ff8a3d", "#4fc3ff", "#ff5c93", "#ffc53d", "#9b7bff", "#b8f13a", "#f4e3c1"];

type View = {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  camZ: number;
  camX: number;
  bend: number;
  horizon: number;
  font: string;
};
type Pt = [number, number];

/** Pixels per metre at distance dz from the camera. */
const scale = (v: View, dz: number) => (0.76 * v.w) / dz;

/** Road position (lanes, metres ahead, metres up) → canvas pixels. */
function at(v: View, x: number, z: number, up = 0): Pt {
  const dz = Math.max(0.8, z - v.camZ);
  const s = scale(v, dz);
  return [v.w / 2 + (x - v.camX) * LANE_M * s + v.bend * dz * dz * v.w * 0.000018, v.horizon + (4 * v.h) / dz - up * s];
}

function poly(g: CanvasRenderingContext2D, pts: Pt[], fill: string, line = 0) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (line > 0) {
    g.lineWidth = line;
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.stroke();
  }
}

/** A box standing on the road; returns its near face as [left, top, width, height]. */
function box(v: View, x: number, w: number, z: number, len: number, up: number, h: number, colors: { face: string; side: string; top: string }) {
  const l = x - w / 2;
  const r = x + w / 2;
  const s = scale(v, Math.max(0.8, z - v.camZ));
  const line = Math.min(3 * (v.w / 400), Math.max(0.6, s * 0.06));
  const nl = at(v, l, z, up);
  const nr = at(v, r, z, up);
  const nlt = at(v, l, z, up + h);
  const nrt = at(v, r, z, up + h);
  const flt = at(v, l, z + len, up + h);
  const frt = at(v, r, z + len, up + h);
  if (flt[0] < nlt[0]) poly(v.g, [nl, nlt, flt, at(v, l, z + len, up)], colors.side, line);
  if (frt[0] > nrt[0]) poly(v.g, [nr, nrt, frt, at(v, r, z + len, up)], colors.side, line);
  if (flt[1] < nlt[1]) poly(v.g, [nlt, nrt, frt, flt], colors.top, line);
  poly(v.g, [nl, nr, nrt, nlt], colors.face, line);
  return [nlt[0], nlt[1], nrt[0] - nlt[0], nl[1] - nlt[1]] as const;
}

function wheels(v: View, x: number, w: number, z: number, size: number) {
  for (const side of [-1, 1]) {
    const [px, py] = at(v, x + side * w * 0.38, z);
    const s = scale(v, Math.max(0.8, z - v.camZ)) * size;
    v.g.fillStyle = INK;
    v.g.fillRect(px - s * 0.3, py - s * 0.75, s * 0.6, s * 0.95);
  }
}

function rect(g: CanvasRenderingContext2D, f: readonly [number, number, number, number], x: number, y: number, w: number, h: number, fill: string) {
  g.fillStyle = fill;
  g.fillRect(f[0] + f[2] * x, f[1] + f[3] * y, f[2] * w, f[3] * h);
}

function label(v: View, text: string, x: number, y: number, size: number, fill: string) {
  // Whole sizes only: the browser caches shaped text per font size.
  if (size < 8) return;
  v.g.font = `800 ${Math.round(size)}px ${v.font}`;
  v.g.textAlign = "center";
  v.g.textBaseline = "middle";
  v.g.fillStyle = fill;
  v.g.fillText(text, x, y);
}

function drawCng(v: View, x: number, z: number, braking: boolean, mine: boolean) {
  const w = SIZES.cng.w;
  wheels(v, x, w, z, 0.45);
  const f = box(v, x, w, z, SIZES.cng.len, 0.3, 0.85, { face: "#1fa862", side: "#15834b", top: "#3ddc84" });
  const c = box(v, x, w * 0.92, z + 0.15, SIZES.cng.len - 0.7, 1.15, 0.65, { face: "#25304a", side: "#1b2438", top: mine ? "#ffc53d" : "#1fa862" });
  rect(v.g, c, 0.14, 0.18, 0.72, 0.6, "#9fd8ee");
  rect(v.g, f, 0.06, 0.2, 0.16, 0.24, braking ? "#ff2d2d" : "#a83232");
  rect(v.g, f, 0.78, 0.2, 0.16, 0.24, braking ? "#ff2d2d" : "#a83232");
  rect(v.g, f, 0.27, 0.45, 0.46, 0.36, "#fff3d6");
  label(v, mine ? "হট্টগোল" : "ঢাকা-থ", f[0] + f[2] / 2, f[1] + f[3] * 0.64, f[2] * (mine ? 0.13 : 0.14), INK);
}

function drawThing(v: View, o: Thing, seed: number) {
  const { g } = v;
  const { w, len } = SIZES[o.kind];
  const roll = hashString(`${seed}:look:${o.id}`);
  const flat = (rx: number, fill: string, edge: string) => {
    const [x0, y0] = at(v, o.x, o.z);
    const [, y1] = at(v, o.x, o.z + len);
    const half = (w * LANE_M * scale(v, Math.max(0.8, o.z + len / 2 - v.camZ))) / 2;
    g.beginPath();
    g.ellipse(x0, (y0 + y1) / 2, half * rx, Math.max(1.2, (y0 - y1) / 2), 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = Math.max(0.8, half * 0.08);
    g.strokeStyle = edge;
    g.stroke();
  };
  switch (o.kind) {
    case "pothole":
      return flat(1, "#120d1a", "#8b8296");
    case "water":
      return flat(1, "rgba(79,195,255,0.85)", "#d9f3ff");
    case "cow": {
      const [x, y] = at(v, o.x, o.z);
      const s = scale(v, Math.max(0.8, o.z - v.camZ)) * 1.9;
      g.font = `${Math.round(s)}px sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.fillStyle = INK;
      g.fillText("🐄", x, y);
      return;
    }
    case "cng":
      return drawCng(v, o.x, o.z, false, false);
    case "rickshaw": {
      wheels(v, o.x, w, o.z, 0.4);
      const f = box(v, o.x, w, o.z, len * 0.5, 0.45, 0.75, { face: "#ff5c93", side: "#c2185b", top: "#ffc53d" });
      rect(g, f, 0.12, 0.2, 0.76, 0.5, "#ffc53d");
      rect(g, f, 0.4, 0.28, 0.2, 0.34, "#c2185b");
      const hood = box(v, o.x, w * 0.9, o.z + 0.3, len * 0.35, 1.2, 0.6, { face: "#4fc3ff", side: "#0b6aa8", top: "#9b7bff" });
      rect(g, hood, 0, 0.72, 1, 0.16, "#fff3d6");
      return;
    }
    case "uturn":
    case "car": {
      const paint = [
        { face: "#4fc3ff", side: "#0b6aa8", top: "#8ad8ff" },
        { face: "#f4f1ea", side: "#b9b3a6", top: "#ffffff" },
        { face: "#9b7bff", side: "#5b3fd6", top: "#bba6ff" },
      ][roll % 3]!;
      wheels(v, o.x, w, o.z, 0.45);
      const f = box(v, o.x, w, o.z, len, 0.25, 0.75, paint);
      const cabin = box(v, o.x, w * (o.kind === "uturn" ? 0.5 : 0.84), o.z + len * 0.18, len * 0.5, 1, 0.55, paint);
      rect(g, cabin, 0.1, 0.15, 0.8, 0.7, "#25304a");
      if (o.kind === "uturn") {
        rect(g, f, 0.02, 0.2, 0.07, 0.3, "#ffc53d");
        label(v, "↩", f[0] + f[2] / 2, f[1] + f[3] * 0.55, f[3] * 0.8, INK);
      } else {
        rect(g, f, 0.05, 0.25, 0.16, 0.25, "#d93636");
        rect(g, f, 0.79, 0.25, 0.16, 0.25, "#d93636");
        rect(g, f, 0.34, 0.5, 0.32, 0.26, "#fff3d6");
      }
      return;
    }
    case "bus": {
      const paint = roll % 2 ? { face: "#ff8a3d", side: "#c25a14", top: "#ffb27d" } : { face: "#e8503f", side: "#a93023", top: "#ff8b7d" };
      wheels(v, o.x, w, o.z, 0.6);
      const f = box(v, o.x, w, o.z, len, 0.35, 2.5, paint);
      rect(g, f, 0.1, 0.1, 0.8, 0.3, "#25304a");
      rect(g, f, 0.1, 0.48, 0.8, 0.2, "#fff3d6");
      label(v, ["গুলিস্তান", "মিরপুর ১০", "উত্তরা", "মতিঝিল"][roll % 4]!, f[0] + f[2] / 2, f[1] + f[3] * 0.585, f[2] * 0.16, INK);
      rect(g, f, 0.05, 0.78, 0.14, 0.1, "#ffd9d9");
      rect(g, f, 0.81, 0.78, 0.14, 0.1, "#ffd9d9");
      return;
    }
  }
}

const BLOCK = 22;

function drawBuilding(v: View, side: -1 | 1, i: number, seed: number) {
  const roll = hashString(`${seed}:house:${side}:${i}`);
  const z = i * BLOCK;
  const x = side < 0 ? -2.3 : LANES + 2.3;
  const height = 6 + (roll % 11);
  const wall = WALLS[roll % WALLS.length]!;
  const f = box(v, x, 2.4, z, BLOCK - 5, 0, height, { face: wall, side: wall, top: "#fff3d6" });
  // Shade the wall that faces the road, then windows on the near face.
  const inner = side < 0 ? x + 1.2 : x - 1.2;
  poly(v.g, [at(v, inner, z), at(v, inner, z, height), at(v, inner, z + BLOCK - 5, height), at(v, inner, z + BLOCK - 5)], "rgba(26,19,37,0.22)");
  const floors = Math.floor(height / 3);
  if (f[2] > 14) {
    for (let r = 0; r < floors; r++) for (let c = 0; c < 3; c++) rect(v.g, f, 0.12 + c * 0.29, 0.06 + (r / floors) * 0.72, 0.18, 0.3 / floors, (roll >> (r * 3 + c)) & 1 ? "#25304a" : "#ffe7a8");
    rect(v.g, f, 0.06, 1 - 2.6 / height, 0.88, 1.2 / height, INK);
    label(v, shopSigns[roll % shopSigns.length]!, f[0] + f[2] / 2, f[1] + f[3] * (1 - 2 / height), f[2] * 0.16, "#ffc53d");
  }
}

function drawBay(v: View, sim: Sim) {
  const { z, type } = sim.bay;
  const from = Math.max(z, v.camZ + 1.5);
  const to = z + BAY.len;
  if (to <= from) return;
  poly(v.g, [at(v, 0, from), at(v, BAY.x, from), at(v, BAY.x, to), at(v, 0, to)], type === "pickup" ? "rgba(79,195,255,0.75)" : "rgba(184,241,58,0.75)");
}

function drawWaiting(v: View, sim: Sim) {
  const { z, type } = sim.bay;
  const post = z + BAY.len * 0.6;
  if (post - v.camZ < 1.5) return;
  const s = scale(v, post - v.camZ);
  const [x, y] = at(v, -0.32, post);
  const g = v.g;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = INK;
  if (type === "pickup") {
    g.font = `${Math.round(s * 2)}px sans-serif`;
    g.fillText(passengerCopy[sim.waiting].emoji, x, y);
  }
  g.font = `${Math.round(s * 1.7)}px sans-serif`;
  g.fillText(type === "pickup" ? "👋" : "📍", x, y - s * 2.2);
}

/** Draw one frame. `shake` is in pixels (0 with reduced motion). */
export function drawScene(g: CanvasRenderingContext2D, w: number, h: number, sim: Sim, opts: { braking: boolean; shake: number; blink: boolean; font: string }) {
  const v: View = {
    g,
    w,
    h,
    camZ: sim.z - CAM,
    camX: LANES / 2 + (sim.x - LANES / 2) * 0.8,
    bend: bendAt(sim.seed, sim.z + 50),
    horizon: h * 0.3,
    font: opts.font,
  };
  g.save();
  g.translate(opts.shake, 0);

  // Sky, sun and a far skyline.
  const dusk = sim.t / 90_000;
  const sky = g.createLinearGradient(0, 0, 0, v.horizon);
  sky.addColorStop(0, dusk > 0.66 ? "#ff9d6e" : "#7fd3ff");
  sky.addColorStop(1, "#fff3d6");
  g.fillStyle = sky;
  g.fillRect(-20, 0, w + 40, v.horizon + 1);
  g.fillStyle = "#ffc53d";
  g.beginPath();
  g.arc(w * 0.76, v.horizon * (0.3 + dusk * 0.4), w * 0.06, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#cdb8d8";
  for (let i = -1; i < 15; i++) {
    const tall = 0.12 + ((hashString(`${sim.seed}:sky:${i}`) % 100) / 100) * 0.3;
    g.fillRect(i * w * 0.075 - v.bend * w * 0.05, v.horizon * (1 - tall), w * 0.066, v.horizon * tall + 1);
  }
  g.fillStyle = "#cbb98d";
  g.fillRect(-20, v.horizon, w + 40, h - v.horizon);

  // Road, far to near.
  const STEP = 6;
  const first = Math.floor((v.camZ + 1.2) / STEP);
  for (let i = first + Math.ceil(VIEW / STEP); i >= first; i--) {
    const z0 = Math.max(i * STEP, v.camZ + 1.2);
    const z1 = (i + 1) * STEP + 0.05;
    const odd = i & 1;
    poly(g, [at(v, -1.1, z0), at(v, LANES + 1.1, z0), at(v, LANES + 1.1, z1), at(v, -1.1, z1)], odd ? "#d98f6a" : "#c97f5c");
    poly(g, [at(v, -0.12, z0), at(v, LANES + 0.12, z0), at(v, LANES + 0.12, z1), at(v, -0.12, z1)], odd ? "#ffc53d" : INK);
    poly(g, [at(v, 0, z0), at(v, LANES, z0), at(v, LANES, z1), at(v, 0, z1)], odd ? "#4a4358" : "#453e53");
    if (odd) for (let l = 1; l < LANES; l++) poly(g, [at(v, l - 0.025, z0), at(v, l + 0.025, z0), at(v, l + 0.025, z1), at(v, l - 0.025, z1)], "#fff3d6");
  }
  drawBay(v, sim);
  const flat = (k: ThingKind) => k === "pothole" || k === "water";
  for (const o of sim.things) if (flat(o.kind) && o.z > v.camZ + 1.5) drawThing(v, o, sim.seed);

  // Standing things, far to near, with the CNG in its place.
  const items: { z: number; draw: () => void }[] = [];
  const b0 = Math.floor(v.camZ / BLOCK) + 1;
  for (let i = b0; i < b0 + VIEW / BLOCK; i++) {
    if (i * BLOCK - v.camZ < 3) continue;
    items.push({ z: i * BLOCK + 8, draw: () => (drawBuilding(v, -1, i, sim.seed), drawBuilding(v, 1, i, sim.seed)) });
  }
  for (const o of sim.things) if (!flat(o.kind) && o.z > v.camZ + 1.5 && o.z < v.camZ + VIEW) items.push({ z: o.z, draw: () => drawThing(v, o, sim.seed) });
  items.push({ z: sim.bay.z + BAY.len * 0.6, draw: () => drawWaiting(v, sim) });
  if (!opts.blink) items.push({ z: sim.z, draw: () => drawCng(v, sim.x, sim.z, opts.braking, true) });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) if (it.z < v.camZ + VIEW + 10) it.draw();
  if (sim.ride && !opts.blink) {
    const [x, y] = at(v, sim.x, sim.z, 2.1);
    g.font = `${Math.round(scale(v, CAM) * 0.75)}px sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillStyle = INK;
    g.fillText(passengerCopy[sim.ride.id].emoji, x, y);
  }
  g.restore();
}

