// CNG Driver — pure, deterministic driving simulation (no DOM, no React).
//
// World: a 4-lane one-way road (x 0..4, lane 0 = left kerb), z in metres along
// the road. The player's CNG starts at z = 0 and drives itself forward; the
// player only steers and brakes. Fixed STEP_MS steps.
//
// Traffic: every vehicle moves at TRAFFIC_V, so rows keep their spacing. Rows
// live in the traffic's own frame (u = z − TRAFFIC_V·t), and row i depends only
// on (seed, i): the same seed = the same road, whatever the player does.
// Fairness: each row leaves a "safe lane" that is the same as, or next to, the
// previous row's. Potholes, puddles and cows stand still between the rows.
//
// Trips: brake inside a bay on the left kerb to pick a passenger up, and again
// at the next bay to drop them. Fare = distance + a tip for patience left.

import { createRng, hashString } from "@/lib/random";

export const GAME_SLUG = "cng-driver";
export const LANES = 4;
export const STEP_MS = 1000 / 60;
const DT = STEP_MS / 1000;
export const RUN_MS = 90_000;
export const MAX_CRASHES = 3;
/** Taka lost per bump or crash. */
export const BUMP_COST = 20;
/** How far ahead things exist (metres). */
export const VIEW = 150;

export const PLAYER = { w: 0.46, len: 2.6 } as const;
const TRAFFIC_V = 6;
const ACCEL = 7;
const BRAKE = 17;
const STEER = 2.7;
const FORGIVE = 0.06;
/** Slower than this inside a bay counts as pulled over (m/s). */
export const STOP_V = 5.5;
/** The bay's reach: how far right (lane units) and how long (metres). */
export const BAY = { x: 1.2, len: 42 } as const;
/** From this many metres before the bay, stopping already counts (and the "BRAKE!" cue shows). */
export const BAY_EARLY = 14;

export type VehicleKind = "rickshaw" | "cng" | "car" | "bus" | "uturn";
export type HazardKind = "pothole" | "water" | "cow";
export type ThingKind = VehicleKind | HazardKind;

/** w in lanes, len in metres. */
export const SIZES: Record<ThingKind, { w: number; len: number }> = {
  rickshaw: { w: 0.5, len: 2.4 },
  cng: { w: 0.48, len: 2.6 },
  car: { w: 0.62, len: 4 },
  bus: { w: 0.8, len: 9 },
  uturn: { w: 1.5, len: 2 }, // a car standing across two lanes
  pothole: { w: 0.5, len: 1.6 },
  water: { w: 0.85, len: 5 },
  cow: { w: 0.55, len: 1.4 },
};

export type Thing = { id: number; kind: ThingKind; x: number; z: number; moving: boolean; hit: boolean };

/** Ids are permanent (copy lives in data/games/cng-driver.ts). */
export const PASSENGERS = {
  office: { pay: 1.25, patience: 1.35, fragile: 3 },
  student: { pay: 0.85, patience: 1.9, fragile: 2 },
  bazar: { pay: 1, patience: 1.7, fragile: 6 },
  cake: { pay: 1.3, patience: 1.7, fragile: 9 },
  family: { pay: 1.1, patience: 1.6, fragile: 4 },
  airport: { pay: 1.45, patience: 1.3, fragile: 3 },
} as const;
export type PassengerId = keyof typeof PASSENGERS;
const PASSENGER_IDS = Object.keys(PASSENGERS) as PassengerId[];

export type Bay = { z: number; type: "pickup" | "drop" };
export type Ride = { id: PassengerId; from: number; distance: number; patience: number; full: number };
export type Input = { steer: -1 | 0 | 1; brake: boolean };

export type Sim = {
  seed: number;
  t: number;
  z: number;
  v: number;
  x: number;
  things: Thing[];
  nextId: number;
  rowRng: () => number;
  hazardRng: () => number;
  tripRng: () => number;
  row: number;
  rowU: number;
  safeLane: number;
  jamAt: number;
  jamRows: number;
  hazardZ: number;
  bay: Bay;
  /** Passenger waiting at the pickup bay. */
  waiting: PassengerId;
  ride: Ride | null;
  taka: number;
  earned: number;
  trips: number;
  lost: number;
  bumps: number;
  crashes: number;
  topV: number;
  safeUntil: number;
  slipUntil: number;
  over: "time" | "garage" | null;
};

export type StepEvent =
  | { type: "pickup"; passenger: PassengerId }
  | { type: "drop"; passenger: PassengerId; fare: number; tip: number }
  | { type: "missed"; bay: Bay["type"] }
  | { type: "left"; passenger: PassengerId }
  | { type: "bump" | "crash"; kind: ThingKind }
  | { type: "splash" }
  | { type: "jam" }
  | { type: "phase"; phase: number };

const stream = (seed: number, key: string) => createRng(hashString(`${GAME_SLUG}:${seed}:${key}`));

export function createSim(seed: number): Sim {
  const rowRng = stream(seed, "rows");
  const tripRng = stream(seed, "trips");
  return {
    seed,
    t: 0,
    z: 0,
    v: 6,
    x: 1.5,
    things: [],
    nextId: 1,
    rowRng,
    hazardRng: stream(seed, "hazards"),
    tripRng,
    row: 0,
    rowU: 70,
    safeLane: 1,
    jamAt: 10 + Math.floor(rowRng() * 5),
    jamRows: 0,
    hazardZ: 110,
    bay: { z: 90 + Math.round(tripRng() * 30), type: "pickup" },
    waiting: pick(PASSENGER_IDS, tripRng()),
    ride: null,
    taka: 0,
    earned: 0,
    trips: 0,
    lost: 0,
    bumps: 0,
    crashes: 0,
    topV: 0,
    safeUntil: 0,
    slipUntil: 0,
    over: null,
  };
}

function pick<T>(items: readonly T[], roll: number): T {
  return items[Math.min(items.length - 1, Math.floor(roll * items.length))] as T;
}

/** 0, 1, 2 — the last one is office time. */
export function phaseAt(ms: number): number {
  return Math.min(2, Math.floor(ms / (RUN_MS / 3)));
}

export function maxSpeed(ms: number): number {
  return 16 + phaseAt(ms) * 2.5;
}

/** Road bend at z, −1 (left) to 1 (right). Seeded, smooth between 90 m knots. */
export function bendAt(seed: number, z: number): number {
  const knot = (i: number) => (i < 1 ? 0 : (hashString(`${GAME_SLUG}:${seed}:bend:${i}`) % 2001) / 1000 - 1);
  const p = Math.max(0, z) / 90;
  const i = Math.floor(p);
  const f = p - i;
  const s = f * f * (3 - 2 * f);
  return knot(i) * (1 - s) + knot(i + 1) * s;
}

function add(sim: Sim, kind: ThingKind, x: number, z: number, moving: boolean) {
  sim.things.push({ id: sim.nextId++, kind, x, z, moving, hit: false });
}

/** Next row of traffic. Uses only the row stream, so the road never depends on the player. */
function spawnRow(sim: Sim): boolean {
  const rng = sim.rowRng;
  const d = Math.min(1, sim.row / 45);
  let jamStarts = false;
  if (sim.row === sim.jamAt) {
    sim.jamRows = 4;
    jamStarts = true;
    sim.jamAt += 13 + Math.floor(rng() * 5);
  }
  const jam = sim.jamRows > 0;
  if (jam) sim.jamRows -= 1;

  sim.safeLane = Math.max(0, Math.min(LANES - 1, sim.safeLane + Math.floor(rng() * 3) - 1));
  const z = sim.rowU + (TRAFFIC_V * sim.t) / 1000;
  const chance = jam ? 1 : 0.32 + 0.28 * d;
  let longest = 0;
  for (let lane = 0; lane < LANES; lane++) {
    const roll = rng();
    const kindRoll = rng();
    const wobble = (rng() - 0.5) * 0.14;
    // The kerb lane is quieter, so pulling over is possible.
    if (lane === sim.safeLane || roll >= (lane === 0 && !jam ? chance * 0.45 : chance)) continue;
    // A U-turn car needs this lane and the next one.
    if (!jam && kindRoll < 0.07 && lane + 1 < LANES && lane + 1 !== sim.safeLane) {
      add(sim, "uturn", lane + 1, z, true);
      longest = Math.max(longest, SIZES.uturn.len);
      rng();
      rng();
      rng();
      lane++;
      continue;
    }
    const kind: VehicleKind = kindRoll < 0.34 ? "rickshaw" : kindRoll < 0.58 ? "cng" : kindRoll < 0.84 ? "car" : "bus";
    add(sim, kind, lane + 0.5 + wobble, z, true);
    longest = Math.max(longest, SIZES[kind].len);
  }
  sim.row += 1;
  sim.rowU += longest + (jam ? 13 : 19 - 4 * d) + rng() * 7;
  return jamStarts;
}

function spawnHazard(sim: Sim) {
  const rng = sim.hazardRng;
  const roll = rng();
  const kind: HazardKind = roll < 0.5 ? "pothole" : roll < 0.82 ? "water" : "cow";
  const x = Math.floor(rng() * LANES) + 0.5;
  // Bays stay clear.
  const inBay = x < BAY.x && Math.abs(sim.hazardZ - sim.bay.z) < BAY.len + 25;
  if (!inBay) add(sim, kind, x, sim.hazardZ, false);
  sim.hazardZ += 42 + rng() * 45;
}

function nextPickup(sim: Sim, gap: number) {
  sim.ride = null;
  sim.waiting = pick(PASSENGER_IDS, sim.tripRng());
  sim.bay = { z: Math.round(sim.z + gap + sim.tripRng() * 30), type: "pickup" };
}

function hurt(sim: Sim, cost: number) {
  sim.bumps += 1;
  sim.taka = Math.max(0, sim.taka - BUMP_COST);
  if (sim.ride) sim.ride.patience -= cost;
}

/** Advance one fixed step. */
export function step(sim: Sim, input: Input): StepEvent[] {
  const events: StepEvent[] = [];
  if (sim.over) return events;

  const phase = phaseAt(sim.t);
  sim.t += STEP_MS;
  if (phaseAt(sim.t) !== phase) events.push({ type: "phase", phase: phaseAt(sim.t) });

  // Drive.
  const top = maxSpeed(sim.t);
  if (input.brake) sim.v = Math.max(0, sim.v - BRAKE * DT);
  else sim.v = sim.v > top ? Math.max(top, sim.v - ACCEL * DT) : Math.min(top, sim.v + ACCEL * DT);
  sim.topV = Math.max(sim.topV, sim.v);
  sim.z += sim.v * DT;
  const grip = Math.min(1, sim.v / 7) * (sim.t < sim.slipUntil ? 0.4 : 1);
  // Bends push the CNG gently outwards.
  const push = -bendAt(sim.seed, sim.z) * 0.22 * (sim.v / 16);
  sim.x = Math.max(0.3, Math.min(LANES - 0.3, sim.x + (input.steer * STEER * grip + push) * DT));

  // Road ahead.
  while (sim.rowU + (TRAFFIC_V * sim.t) / 1000 < sim.z + VIEW) if (spawnRow(sim)) events.push({ type: "jam" });
  while (sim.hazardZ < sim.z + VIEW) spawnHazard(sim);

  // Traffic and hits.
  for (const o of sim.things) {
    if (o.moving) o.z += TRAFFIC_V * DT;
    if (o.hit) continue;
    const size = SIZES[o.kind];
    if (Math.abs(o.x - sim.x) >= (size.w + PLAYER.w) / 2 - FORGIVE) continue;
    if (o.z >= sim.z + PLAYER.len || o.z + size.len <= sim.z) continue;
    if (o.kind === "water") {
      o.hit = true;
      sim.slipUntil = sim.t + 1300;
      events.push({ type: "splash" });
      continue;
    }
    if (sim.t < sim.safeUntil) continue;
    o.hit = true;
    sim.safeUntil = sim.t + 1300;
    const closing = sim.v - (o.moving ? TRAFFIC_V : 0);
    const hard = o.kind !== "pothole" && closing > 7;
    hurt(sim, sim.ride ? PASSENGERS[sim.ride.id].fragile : 0);
    sim.v *= o.kind === "pothole" ? 0.55 : 0.25;
    if (hard) sim.crashes += 1;
    events.push({ type: hard ? "crash" : "bump", kind: o.kind });
    if (sim.crashes >= MAX_CRASHES) {
      sim.over = "garage";
      return events;
    }
  }
  if (sim.things.some((o) => o.z < sim.z - 14)) sim.things = sim.things.filter((o) => o.z >= sim.z - 14);

  // Passenger and bays.
  if (sim.ride) {
    sim.ride.patience -= DT;
    if (sim.ride.patience <= 0) {
      events.push({ type: "left", passenger: sim.ride.id });
      sim.lost += 1;
      nextPickup(sim, 80);
    }
  }
  const front = sim.z + PLAYER.len;
  if (front >= sim.bay.z - BAY_EARLY && sim.z <= sim.bay.z + BAY.len && sim.x <= BAY.x && sim.v <= STOP_V) {
    if (sim.ride) {
      const p = PASSENGERS[sim.ride.id];
      const fare = Math.round(((40 + sim.ride.distance * 0.4) * p.pay) / 5) * 5;
      const tip = Math.round((60 * Math.max(0, sim.ride.patience / sim.ride.full)) / 5) * 5;
      sim.taka += fare + tip;
      sim.earned += fare + tip;
      sim.trips += 1;
      events.push({ type: "drop", passenger: sim.ride.id, fare, tip });
      nextPickup(sim, 70);
    } else {
      const id = sim.waiting;
      const distance = 160 + Math.round(sim.tripRng() * 100);
      const full = (distance / 10.5) * PASSENGERS[id].patience;
      sim.ride = { id, from: sim.z, distance, patience: full, full };
      sim.bay = { z: Math.round(sim.z + distance), type: "drop" };
      events.push({ type: "pickup", passenger: id });
    }
  } else if (sim.z > sim.bay.z + BAY.len) {
    events.push({ type: "missed", bay: sim.bay.type });
    sim.bay = { z: Math.round(sim.z + 90), type: sim.bay.type };
  }

  if (sim.t >= RUN_MS) sim.over = "time";
  return events;
}

/** Final score = taka in hand. */
export function score(sim: Sim): number {
  return sim.taka;
}

/** Speed shown to players, in pretend km/h. */
export function kmh(v: number): number {
  return Math.round(v * 3);
}

export type RankId = "learner" | "lane-finder" | "meter-master" | "road-king";

/** Title is a pure function of score. Never rename ids. */
export function rankFor(taka: number): RankId {
  if (taka >= 680) return "road-king";
  if (taka >= 500) return "meter-master";
  if (taka >= 200) return "lane-finder";
  return "learner";
}

/** Deterministic pick of a line. */
export function pickLine<T>(items: readonly T[], seed: number, key: string): T {
  return items[hashString(`${GAME_SLUG}:${seed}:${key}`) % items.length] as T;
}
