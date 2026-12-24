"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode, type RefObject } from "react";
import { ChallengeBanner, ChallengeOutcome, ShareActions } from "@/components/games/challenge-ui";
import { drawScene } from "@/components/games/cng-driver-scene";
import { useI18n } from "@/components/providers/lang-provider";
import { ResultCard } from "@/components/share/result-card";
import { ResultShareKit, useHost, useOrigin } from "@/components/share/result-share-kit";
import { accentBg, btnGhost, btnPrimary, card } from "@/components/ui/styles";
import { getGame } from "@/data/games";
import { cngDriverCopy as copy, driverRanks, passengerCopy, thingNames } from "@/data/games/cng-driver";
import { track } from "@/lib/analytics";
import { challengePath, type FriendChallenge } from "@/lib/challenge";
import {
  BAY,
  BAY_EARLY,
  GAME_SLUG,
  MAX_CRASHES,
  RUN_MS,
  STEP_MS,
  createSim,
  kmh,
  rankFor,
  score,
  step,
  type Input,
  type Sim,
  type StepEvent,
} from "@/lib/games/cng-driver";
import { createBestStore, encodeSeed, prefersReducedMotion } from "@/lib/games/shared";
import { fmt, num, t, type Text } from "@/lib/i18n/core";
import { newSeed } from "@/lib/random";
import type { ResultCardData } from "@/lib/result-card";
import { playSound, soundStore } from "@/lib/sound";

const bestStore = createBestStore(`hottogol:${GAME_SLUG}:best`);
const gameInfo = getGame(GAME_SLUG)!;
const COUNTDOWN_MS = 1500;
const END_MS = 900;
const TOAST_MS = 2000;

type Phase = "idle" | "playing" | "over";
type Control = "left" | "right" | "brake";
type Result = {
  score: number;
  trips: number;
  bumps: number;
  topKmh: number;
  metres: number;
  ending: "time" | "garage";
  seed: number;
  newBest: boolean;
};

const both = (text: Text, values: (lang: "en" | "bn") => Record<string, string | number>) => ({
  en: fmt(t(text, "en"), values("en")),
  bn: fmt(t(text, "bn"), values("bn")),
});

export function CngDriverGame({ challenge }: { challenge: FriendChallenge | null }) {
  const { lang } = useI18n();
  const best = useSyncExternalStore(bestStore.subscribe, bestStore.read, () => 0);
  const sound = useSyncExternalStore(soundStore.subscribe, soundStore.read, () => false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [seed, setSeed] = useState<number | null>(challenge?.seed ?? null);
  const [count, setCount] = useState<number | null>(0);
  const [toast, setToast] = useState<{ id: number; text: Text; tone: "good" | "bad" | "info" } | null>(null);
  const [hud, setHud] = useState<{ taka: number; trips: number; crashes: number; ride: Sim["ride"] | null; waiting: Sim["waiting"] }>({
    taka: 0,
    trips: 0,
    crashes: 0,
    ride: null,
    waiting: "student",
  });
  const [ending, setEnding] = useState<Result["ending"] | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const bayRef = useRef<HTMLSpanElement>(null);
  const patienceRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** Every finger or key that is holding a control. */
  const heldRef = useRef(new Map<string, Control>());

  useEffect(() => {
    if (phase !== "playing" || seed === null) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    const timeEl = timeRef.current;
    const speedEl = speedRef.current;
    const bayEl = bayRef.current;
    const patienceEl = patienceRef.current;
    if (!stage || !canvas || !g || !timeEl || !speedEl || !bayEl || !patienceEl) return;

    const reduce = prefersReducedMotion();
    const held = heldRef.current;
    held.clear();
    const sim = createSim(seed);
    const font = getComputedStyle(document.body).fontFamily;
    let toastId = 0;
    let toastTimer = 0;
    let shakeUntil = 0;
    // Pixels per CSS pixel; drops on phones that draw slowly (see render).
    let sharp = Math.min(2, window.devicePixelRatio || 1);
    let drawMs = 0;

    const resize = () => {
      canvas.width = Math.round(stage.clientWidth * sharp);
      canvas.height = Math.round(stage.clientHeight * sharp);
    };

    const input = (): Input => {
      let left = false;
      let right = false;
      let brake = false;
      for (const c of held.values()) {
        if (c === "left") left = true;
        else if (c === "right") right = true;
        else brake = true;
      }
      return { steer: left === right ? 0 : left ? -1 : 1, brake };
    };

    const say = (text: Text, tone: "good" | "bad" | "info") => {
      const id = ++toastId;
      setToast({ id, text, tone });
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast((x) => (x?.id === id ? null : x)), TOAST_MS);
    };

    const syncHud = () => setHud({ taka: sim.taka, trips: sim.trips, crashes: sim.crashes, ride: sim.ride, waiting: sim.waiting });

    const handle = (e: StepEvent, now: number) => {
      switch (e.type) {
        case "pickup":
          say(passengerCopy[e.passenger].hello, "good");
          playSound("drop");
          return syncHud();
        case "drop": {
          const paid = both(copy.dropped, (l) => ({ fare: num(e.fare, l), tip: num(e.tip, l) }));
          const bye = passengerCopy[e.passenger].bye;
          say({ en: `${paid.en} · ${t(bye, "en")}`, bn: `${paid.bn} · ${t(bye, "bn")}` }, "good");
          playSound("win");
          return syncHud();
        }
        case "missed":
          return say(e.bay === "pickup" ? copy.missedPickup : copy.missedDrop, "info");
        case "left":
          say(copy.gaveUp, "bad");
          playSound("foul");
          return syncHud();
        case "bump":
        case "crash":
          say(e.kind === "pothole" ? copy.bump : both(copy.crash, (l) => ({ what: t(thingNames[e.kind], l) })), "bad");
          playSound("crash", e.type === "crash" ? 1 : 0.4);
          if (!reduce) shakeUntil = now + (e.type === "crash" ? 380 : 180);
          try {
            navigator.vibrate?.(e.type === "crash" ? 90 : 35);
          } catch {
            // vibration unsupported
          }
          return syncHud();
        case "splash":
          playSound("whoosh");
          return say(copy.splash, "info");
        case "jam":
          return say(copy.jam, "info");
        case "phase":
          return say(copy.phases[e.phase]!, "info");
      }
    };

    const readouts = () => {
      timeEl.textContent = fmt(t(copy.seconds, lang), { n: num(Math.ceil(Math.max(0, RUN_MS - sim.t) / 1000), lang) });
      speedEl.textContent = fmt(t(copy.kmh, lang), { n: num(kmh(sim.v), lang) });
      const away = Math.round(sim.bay.z - sim.z);
      const inBay = away <= BAY_EARLY && away > -BAY.len;
      bayEl.textContent = inBay ? t(copy.here, lang) : fmt(t(copy.metres, lang), { n: num(Math.max(0, away), lang) });
      patienceEl.style.transform = `scaleX(${sim.ride ? Math.max(0, sim.ride.patience / sim.ride.full) : 0})`;
    };

    const render = (now: number) => {
      const from = performance.now();
      const shake = now < shakeUntil ? Math.sin(now / 14) * canvas.width * 0.012 : 0;
      // Blink while briefly protected after a hit.
      const blink = !reduce && sim.t < sim.safeUntil && !sim.over && Math.floor(now / 90) % 2 === 0;
      drawScene(g, canvas.width, canvas.height, sim, { braking: input().brake, shake, blink, font });
      drawMs += (performance.now() - from - drawMs) * 0.05;
      if (drawMs > 9 && sharp > 1) {
        sharp = Math.max(1, sharp * 0.75);
        drawMs = 0;
        resize();
      }
    };

    const finish = () => {
      const points = score(sim);
      const prev = bestStore.read();
      if (points > prev) bestStore.write(points);
      const end = sim.over ?? "time";
      setResult({
        score: points,
        trips: sim.trips,
        bumps: sim.bumps,
        topKmh: kmh(sim.topV),
        metres: Math.round(sim.z),
        ending: end,
        seed,
        newBest: points > prev,
      });
      setPhase("over");
      track("game_complete", { game: GAME_SLUG, score: points, rank: rankFor(points), outcome: end, trips: sim.trips, bumps: sim.bumps });
    };

    const keyControl = (e: KeyboardEvent): Control | null => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") return "left";
      if (k === "arrowright" || k === "d") return "right";
      if (k === "arrowdown" || k === "s" || k === " ") return "brake";
      return null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const c = keyControl(e);
      if (!c || e.ctrlKey || e.metaKey || e.altKey) return;
      // Space on a control button (sound, brake) keeps its normal meaning elsewhere.
      if (e.target instanceof Element && e.target.closest("input, textarea, select, a, [data-own-keys]")) return;
      e.preventDefault();
      held.set(`key-${e.code}`, c);
    };
    const onKeyUp = (e: KeyboardEvent) => held.delete(`key-${e.code}`);
    const release = () => held.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);

    const ro = new ResizeObserver(() => {
      resize();
      render(performance.now());
    });
    ro.observe(stage);
    resize();
    syncHud();
    readouts();
    stage.focus({ preventScroll: true });

    let raf = 0;
    let acc = 0;
    let pre = COUNTDOWN_MS;
    let lastCount: number | null = 0;
    let endT = 0;
    let lastHud = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // Clamp dt so a backgrounded tab pauses instead of fast-forwarding.
      // (The first frame's timestamp can be slightly older than `last`.)
      const dt = Math.max(0, Math.min(50, now - last));
      last = now;
      if (pre > 0) {
        pre -= dt;
        const c = pre > 0 ? Math.min(2, Math.floor((COUNTDOWN_MS - pre) / (COUNTDOWN_MS / 3))) : null;
        if (c !== lastCount) {
          lastCount = c;
          setCount(c);
        }
      } else if (sim.over) {
        endT += dt;
        if (endT >= END_MS) return finish();
      } else {
        acc += dt;
        while (acc >= STEP_MS && !sim.over) {
          acc -= STEP_MS;
          for (const e of step(sim, input())) handle(e, now);
        }
        if (sim.over) setEnding(sim.over);
      }
      render(now);
      if (now - lastHud > 100) {
        lastHud = now;
        readouts();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(toastTimer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
      held.clear();
    };
  }, [phase, seed, lang]);

  useEffect(() => {
    if (phase === "over") headingRef.current?.focus();
  }, [phase]);

  function start(nextSeed: number, kind: "first" | "retry" | "replay") {
    setSeed(nextSeed);
    setCount(0);
    setToast(null);
    setEnding(null);
    setResult(null);
    setPhase("playing");
    track(kind === "first" ? "game_start" : "game_retry", { game: GAME_SLUG, mode: kind });
    // Instant: holding the road during a smooth scroll would pan the page.
    rootRef.current?.scrollIntoView({ block: "start" });
  }

  function press(e: PointerEvent<HTMLElement>, control: Control) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    heldRef.current.set(`p-${e.pointerId}`, control);
  }
  function letGo(e: PointerEvent<HTMLElement>) {
    heldRef.current.delete(`p-${e.pointerId}`);
  }
  /** Which half of the road was pressed. */
  function side(e: PointerEvent<HTMLElement>): Control {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX < r.left + r.width / 2 ? "left" : "right";
  }

  const isChallenge = challenge !== null && seed === challenge.seed;
  const who = passengerCopy[hud.ride?.id ?? hud.waiting];
  const holdBtn = `${btnPrimary} min-h-16 touch-none select-none`;

  return (
    <div ref={rootRef} className="scroll-mt-2">
      {phase === "idle" && (
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="cd-how">
          {isChallenge && <ChallengeBanner game={GAME_SLUG} challenge={challenge} onAccept={() => start(seed ?? newSeed(), "first")} />}
          <h2 id="cd-how" className="font-display text-2xl font-extrabold">
            {t(copy.howTitle, lang)}
          </h2>
          <ol className="mt-3 grid gap-2">
            {copy.how.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime text-sm font-extrabold">
                  {num(i + 1, lang)}
                </span>
                <span className="text-ink-muted">{t(item, lang)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <p className="text-sm font-bold text-ink-muted">
              🏆 {t(copy.best, lang)}: <span className="text-ink">{fmt(t(copy.money, lang), { n: num(best, lang) })}</span>
            </p>
            <button type="button" onClick={() => start(seed ?? newSeed(), "first")} className={`${btnPrimary} ${accentBg.cng} w-full sm:w-auto`}>
              🛺 {t(copy.start, lang)}
            </button>
          </div>
        </section>
      )}

      {phase === "playing" && (
        <section aria-label={t(copy.roadLabel, lang)} className="mx-auto max-w-[calc(62dvh*3/4)] min-w-0">
          <div className="grid grid-cols-4 gap-1.5">
            <HudTile label={t(copy.taka, lang)} highlight={hud.taka > 0}>
              {fmt(t(copy.money, lang), { n: num(hud.taka, lang) })}
            </HudTile>
            <HudTile label={t(copy.time, lang)}>
              <span ref={timeRef} className="tabular-nums" />
            </HudTile>
            <HudTile label={t(copy.trips, lang)}>{num(hud.trips, lang)}</HudTile>
            <HudTile label={t(copy.body, lang)}>
              <span role="img" aria-label={fmt(t(copy.bodyLeft, lang), { n: num(MAX_CRASHES - hud.crashes, lang) })} className="text-sm">
                {"🟩".repeat(MAX_CRASHES - hud.crashes)}
                {"🟥".repeat(hud.crashes)}
              </span>
            </HudTile>
          </div>

          <div className={`mt-2 flex items-center gap-2 rounded-2xl border-2 border-ink px-3 py-1.5 shadow-pop ${hud.ride ? accentBg.lime : accentBg.sky}`}>
            <span aria-hidden className="text-2xl leading-none">
              {who.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold">{fmt(t(hud.ride ? copy.drop : copy.pickup, lang), { who: t(who.name, lang) })}</p>
              <span aria-hidden className={`mt-0.5 block h-2 overflow-hidden rounded-full border border-ink bg-surface ${hud.ride ? "" : "invisible"}`}>
                <span ref={patienceRef} className="block h-full origin-left bg-chili" />
              </span>
            </div>
            <span ref={bayRef} className="shrink-0 font-display text-lg font-extrabold tabular-nums" />
          </div>

          <div
            ref={stageRef}
            role="application"
            aria-label={t(copy.roadLabel, lang)}
            tabIndex={0}
            onPointerDown={(e) => press(e, side(e))} onPointerUp={letGo} onPointerCancel={letGo} onContextMenu={(e) => e.preventDefault()}
            className="relative mt-2 aspect-[3/4] w-full cursor-pointer touch-none select-none overflow-hidden rounded-card border-2 border-ink bg-[#453e53] shadow-pop"
          >
            <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
            <span ref={speedRef} className="pointer-events-none absolute bottom-2 right-2 rounded-lg border-2 border-ink bg-surface px-2 py-0.5 text-xs font-extrabold tabular-nums" />
            {toast && (
              <span
                key={toast.id}
                className={`pointer-events-none absolute inset-x-3 top-3 block rounded-xl border-2 border-ink px-3 py-1.5 text-center text-sm font-extrabold shadow-pop motion-safe:animate-pop-in ${
                  toast.tone === "good" ? accentBg.lime : toast.tone === "bad" ? accentBg.chili : accentBg.marigold
                }`}
              >
                {t(toast.text, lang)}
              </span>
            )}
            {(count !== null || ending) && (
              <span className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/30">
                <span className="rotate-[-3deg] rounded-2xl border-2 border-ink bg-marigold px-6 py-2 text-center font-display text-4xl font-black shadow-pop-lg">
                  {ending ? t(ending === "garage" ? copy.endGarage : copy.endTime, lang) : t(copy.countdown[count ?? 0]!, lang)}
                </span>
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-[1fr_1.4fr_1fr] gap-2">
            <button type="button" tabIndex={-1} aria-label={t(copy.left, lang)} onPointerDown={(e) => press(e, "left")} onPointerUp={letGo} onPointerCancel={letGo} onContextMenu={(e) => e.preventDefault()} className={`${holdBtn} bg-surface text-2xl`}>
              <span aria-hidden>◀</span>
            </button>
            <button type="button" tabIndex={-1} onPointerDown={(e) => press(e, "brake")} onPointerUp={letGo} onPointerCancel={letGo} onContextMenu={(e) => e.preventDefault()} className={`${holdBtn} ${accentBg.chili}`}>
              🛑 {t(copy.brake, lang)}
            </button>
            <button type="button" tabIndex={-1} aria-label={t(copy.right, lang)} onPointerDown={(e) => press(e, "right")} onPointerUp={letGo} onPointerCancel={letGo} onContextMenu={(e) => e.preventDefault()} className={`${holdBtn} bg-surface text-2xl`}>
              <span aria-hidden>▶</span>
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {toast ? t(toast.text, lang) : ""}
          </p>
          <div className="mt-2 flex justify-end">
            <button type="button" data-own-keys aria-pressed={sound} onClick={() => soundStore.write(!sound)} className={`${btnGhost} min-h-11 px-3 text-sm`}>
              {t(sound ? copy.soundOn : copy.soundOff, lang)}
            </button>
          </div>
        </section>
      )}

      {phase === "over" && result && (
        <ResultView
          result={result}
          challenge={challenge}
          headingRef={headingRef}
          onRetry={() => start(newSeed(), "retry")}
          onReplay={() => start(result.seed, "replay")}
        />
      )}
    </div>
  );
}

function HudTile({ label, highlight = false, children }: { label: string; highlight?: boolean; children: ReactNode }) {
  return (
    <div className={`rounded-2xl border-2 border-ink px-1 py-1 text-center shadow-pop ${highlight ? accentBg.marigold : "bg-surface"}`}>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">{label}</p>
      <p className="font-display text-lg font-extrabold leading-tight">{children}</p>
    </div>
  );
}

function ResultView({
  result,
  challenge,
  headingRef,
  onRetry,
  onReplay,
}: {
  result: Result;
  challenge: FriendChallenge | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRetry: () => void;
  onReplay: () => void;
}) {
  const { lang } = useI18n();
  const host = useHost();
  const origin = useOrigin();
  const rank = driverRanks[rankFor(result.score)];
  const data: ResultCardData = {
    game: t(gameInfo.title, lang),
    emoji: gameInfo.emoji,
    accent: rank.accent,
    headline: fmt(t(copy.money, lang), { n: num(result.score, lang) }),
    headlineLabel: t(result.ending === "garage" ? copy.endGarage : copy.endTime, lang),
    title: t(rank.title, lang),
    titleEmoji: rank.emoji,
    blurb: t(rank.blurb, lang),
    stats: [
      { label: t(copy.statTrips, lang), value: num(result.trips, lang) },
      { label: t(copy.statBumps, lang), value: num(result.bumps, lang) },
      { label: t(copy.statSpeed, lang), value: fmt(t(copy.kmh, lang), { n: num(result.topKmh, lang) }) },
      { label: t(copy.statDistance, lang), value: fmt(t(copy.distance, lang), { n: num(result.metres, lang) }) },
    ],
    path: `/games/${GAME_SLUG}`,
  };
  const url = `${origin}${challengePath({ game: GAME_SLUG, seed: result.seed, score: result.score }) ?? `/games/${GAME_SLUG}`}`;

  return (
    <section className="grid gap-3" aria-labelledby="cd-result">
      <ResultCard data={data} host={host} headingId="cd-result" headingRef={headingRef}>
        {result.newBest && <p className="text-center font-extrabold text-cng-deep">{t(copy.newBest, lang)}</p>}
        <ChallengeOutcome game={GAME_SLUG} challenge={challenge} seed={result.seed} score={result.score} />
        <p className="text-center text-xs font-bold text-ink-muted">
          {t(copy.roadCode, lang)}: <code className="font-mono">{encodeSeed(result.seed)}</code>
        </p>
      </ResultCard>
      <ShareActions
        game={GAME_SLUG}
        seed={result.seed}
        score={result.score}
        text={fmt(t(copy.shareText, lang), { title: t(rank.title, lang), score: num(result.score, lang) })}
        accent={rank.accent}
        rank={rank.id}
      />
      <ResultShareKit
        primary={false}
        data={data}
        url={url}
        fileName={`${GAME_SLUG}-result`}
        onShared={(method) => track("game_share", { game: GAME_SLUG, method, rank: rank.id })}
      />
      <button type="button" onClick={onRetry} className={`${btnPrimary} bg-surface`}>
        {t(copy.retry, lang)}
      </button>
      <button type="button" onClick={onReplay} className={btnGhost}>
        {t(copy.replay, lang)}
      </button>
    </section>
  );
}
