"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { legacyChallenge, type FriendChallenge } from "@/lib/challenge";
import { decodeScore, decodeSeed } from "@/lib/games/shared";
import { useLandingQuery } from "@/lib/use-landing-query";

// The game on its own page. Legacy shared links (?seed=<base36>&s=<score>) are
// read in the browser so the page itself stays static (no server work per visit).
// Each game is its own chunk. Games that need server data have their own wrapper.

type GameProps = { challenge: FriendChallenge | null };

const GAMES = {
  "bazar-bargain": dynamic<GameProps>(() => import("@/components/games/bazar-bargain-game").then((m) => m.BazarBargainGame)),
  "book-cricket": dynamic<GameProps>(() => import("@/components/games/book-cricket-game").then((m) => m.BookCricketGame)),
  "chaos-machine": dynamic<GameProps>(() => import("@/components/games/chaos-machine-game").then((m) => m.ChaosMachineGame)),
  "chicken-crossing": dynamic<GameProps>(() => import("@/components/games/chicken-crossing-game").then((m) => m.ChickenCrossingGame)),
  "cng-catch": dynamic<GameProps>(() => import("@/components/games/cng-catch-game").then((m) => m.CngCatchGame)),
  "cng-driver": dynamic<GameProps>(() => import("@/components/games/cng-driver-game").then((m) => m.CngDriverGame)),
  "delivery-sim": dynamic<GameProps>(() => import("@/components/games/delivery-sim-game").then((m) => m.DeliverySimGame)),
  "dont-tap": dynamic<GameProps>(() => import("@/components/games/dont-tap-game").then((m) => m.DontTapGame)),
  "kacher-guti": dynamic<GameProps>(() => import("@/components/games/kacher-guti-game").then((m) => m.KacherGutiGame)),
  "latim-fight": dynamic<GameProps>(() => import("@/components/games/latim-fight-game").then((m) => m.LatimFightGame)),
  "programmer-rage": dynamic<GameProps>(() => import("@/components/games/programmer-rage-game").then((m) => m.ProgrammerRageGame)),
  "queue-sim": dynamic<GameProps>(() => import("@/components/games/queue-sim-game").then((m) => m.QueueSimGame)),
  "tea-balance": dynamic<GameProps>(() => import("@/components/games/tea-balance-game").then((m) => m.TeaBalanceGame)),
  "traffic-controller": dynamic<GameProps>(() => import("@/components/games/traffic-controller-game").then((m) => m.TrafficControllerGame)),
  "traffic-dodge": dynamic<GameProps>(() => import("@/components/games/traffic-dodge-game").then((m) => m.TrafficDodgeGame)),
} satisfies Record<string, ComponentType<GameProps>>;

export function GameFromUrl({ slug }: { slug: keyof typeof GAMES }) {
  const params = new URLSearchParams(useLandingQuery());
  const challenge = legacyChallenge(slug, decodeSeed(params.get("seed")), decodeScore(params.get("s")));
  const Game = GAMES[slug];
  // Remount when a challenge arrives: games read it as initial state.
  return <Game key={challenge ? "challenge" : "own"} challenge={challenge} />;
}
