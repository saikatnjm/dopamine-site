import { describe, expect, it } from "vitest";
import { decodeChallenge, encodeChallenge } from "@/lib/challenge";
import { BAY, BAY_EARLY, LANES, MAX_CRASHES, PLAYER, RUN_MS, SIZES, STEP_MS, createSim, rankFor, score, step, type Input, type Sim, type StepEvent } from "@/lib/games/cng-driver";

const NONE: Input = { steer: 0, brake: false };

function drive(sim: Sim, input: (s: Sim) => Input, ms = RUN_MS + 100): StepEvent[] {
  const events: StepEvent[] = [];
  for (let t = 0; t < ms && !sim.over; t += STEP_MS) events.push(...step(sim, input(sim)));
  return events;
}

/** An empty road, so only the passenger rules are in play. */
function clear(sim: Sim) {
  sim.things = [];
}

describe("road", () => {
  it("same seed + same driving = same run", () => {
    const weave = (s: Sim): Input => ({ steer: Math.floor(s.t / 700) % 2 ? 1 : -1, brake: Math.floor(s.t / 1500) % 4 === 0 });
    const [a, b] = [createSim(77), createSim(77)];
    expect(drive(a, weave)).toEqual(drive(b, weave));
    expect([a.taka, a.z, a.x, a.over]).toEqual([b.taka, b.z, b.x, b.over]);
  });

  it("traffic rows don't depend on how the player drives", () => {
    const rows = (input: Input) => {
      const sim = createSim(5);
      const seen = new Set<string>();
      drive(sim, () => {
        // u = z − 6·t stays constant for moving vehicles.
        for (const o of sim.things) if (o.moving) seen.add(`${Math.round((o.z - (6 * sim.t) / 1000) * 10)}:${o.kind}@${o.x.toFixed(3)}`);
        sim.crashes = 0;
        return input;
      }, 30_000);
      return seen;
    };
    const near = (a: string, all: Set<string>) => {
      const [u, look] = a.split(":");
      return [-1, 0, 1].some((d) => all.has(`${Number(u) + d}:${look}`));
    };
    const fast = rows(NONE);
    const slow = rows({ steer: 1, brake: false });
    const [few, many] = slow.size < fast.size ? [slow, fast] : [fast, slow];
    expect(few.size).toBeGreaterThan(8);
    expect([...few].filter((r) => !near(r, many))).toEqual([]);
  });

  it("every row leaves a lane open for the CNG", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const sim = createSim(seed);
      const rows = new Map<string, { x: number; w: number }[]>();
      drive(sim, () => {
        for (const o of sim.things) {
          if (!o.moving) continue;
          const key = (o.z - (6 * sim.t) / 1000).toFixed(1);
          const row = rows.get(key) ?? [];
          if (!row.some((r) => r.x === o.x)) row.push({ x: o.x, w: SIZES[o.kind].w });
          rows.set(key, row);
        }
        sim.crashes = 0;
        return NONE;
      }, 40_000);
      for (const row of rows.values()) {
        const open = Array.from({ length: LANES }, (_, l) => l + 0.5).some((x) => row.every((r) => Math.abs(r.x - x) >= (r.w + PLAYER.w) / 2 - 0.06));
        expect(open).toBe(true);
      }
    }
  });
});

describe("trips", () => {
  it("braking in the bays picks up, drops and pays", () => {
    const sim = createSim(9);
    const events: StepEvent[] = [];
    while (sim.trips < 1 && !sim.over) {
      clear(sim);
      const near = sim.bay.z - sim.z;
      events.push(...step(sim, { steer: sim.x > 0.6 ? -1 : 0, brake: near < 6 && near > -BAY.len && sim.v > 4 }));
    }
    expect(events.map((e) => e.type)).toEqual(expect.arrayContaining(["pickup", "drop"]));
    const drop = events.find((e) => e.type === "drop")!;
    expect(drop.type === "drop" && drop.fare + drop.tip).toBe(score(sim));
    expect(score(sim)).toBeGreaterThan(0);
    expect(sim.bay.type).toBe("pickup");
  });

  it("driving past a bay moves it ahead; a passenger without patience leaves", () => {
    const sim = createSim(9);
    const events: StepEvent[] = [];
    while (!events.some((e) => e.type === "missed")) {
      clear(sim);
      events.push(...step(sim, { steer: 1, brake: false }));
    }
    expect(sim.bay.z).toBeGreaterThan(sim.z);
    sim.ride = { id: "office", from: sim.z, distance: 200, patience: 0.01, full: 20 };
    expect(step(sim, NONE).some((e) => e.type === "left")).toBe(true);
    expect(sim.ride).toBeNull();
    expect(sim.lost).toBe(1);
  });
});

describe("the BRAKE cue", () => {
  it("stopping as soon as it shows is enough", () => {
    const sim = createSim(9);
    while (!sim.ride && sim.t < 30_000) {
      clear(sim);
      step(sim, { steer: sim.x > 0.6 ? -1 : 0, brake: sim.bay.z - sim.z <= BAY_EARLY });
    }
    expect(sim.ride).not.toBeNull();
  });
});

describe("crashes and results", () => {
  it("not steering ends in the garage; taka never goes below zero", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const sim = createSim(seed);
      drive(sim, () => NONE);
      expect(sim.over).toBe("garage");
      expect(sim.crashes).toBe(MAX_CRASHES);
      expect(sim.taka).toBeGreaterThanOrEqual(0);
    }
  });

  it("a clear road ends on time", () => {
    const sim = createSim(3);
    drive(sim, () => (clear(sim), NONE));
    expect(sim.over).toBe("time");
  });

  it("ranks follow the taka; dr tokens round-trip", () => {
    expect([0, 199, 200, 500, 680].map(rankFor)).toEqual(["learner", "learner", "lane-finder", "meter-master", "road-king"]);
    const token = encodeChallenge({ game: "cng-driver", seed: 123, score: 480 })!;
    expect(token).toMatch(/^1dr\./);
    expect(decodeChallenge(token)).toEqual({ game: "cng-driver", seed: 123, score: 480 });
  });
});
