import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { bigGames, getBigGame, liveBigGames } from "@/data/big-games";
import { listGames } from "@/data/games";
import { HOW_TO } from "@/data/how-to";
import { howToProblems } from "@/lib/how-to";
import { normalizeEvent } from "@/lib/analytics-taxonomy";
import { LANGS, t } from "@/lib/i18n/core";
import { DESC_MAX, DESC_MIN, fullTitle, TITLE_MAX } from "@/lib/seo";

describe("big games", () => {
  it("slugs are valid and don't clash with Hottogol's own games", () => {
    const slugs = bigGames.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const own = new Set(listGames().map((g) => g.slug));
    expect(slugs.filter((s) => own.has(s) || !/^[a-z0-9-]{1,40}$/.test(s))).toEqual([]);
  });

  it("a game that isn't live has no address, page or sitemap entry", () => {
    const urls = sitemap().map((e) => e.url);
    for (const g of bigGames) {
      const listed = urls.some((u) => u.endsWith(`/games/${g.slug}`));
      expect(listed).toBe(g.live);
      expect(getBigGame(g.slug) !== undefined).toBe(g.live);
      // Unregistered addresses must not even be written down (public repo).
      if (!g.live) expect(JSON.stringify(g)).not.toMatch(/https?:|pages\.dev/);
    }
    for (const g of liveBigGames()) for (const lang of LANGS) expect(t(g.url, lang)).toMatch(/^https:\/\//);
  });

  it("every game is ready to go live: picture, how-to, search text", () => {
    for (const g of bigGames) {
      expect(existsSync(`public${g.picture}`), g.picture).toBe(true);
      for (const lang of LANGS) {
        const { title, description } = g.seo[lang];
        expect(fullTitle(title).length, title).toBeLessThanOrEqual(TITLE_MAX);
        expect(description.length, description).toBeGreaterThanOrEqual(DESC_MIN);
        expect(description.length, description).toBeLessThanOrEqual(DESC_MAX);
      }
    }
    // Checked together with the activities' how-to text, so nothing repeats.
    const own = Object.fromEntries(bigGames.map((g) => [`big:${g.slug}`, g.howTo]));
    expect(howToProblems({ ...HOW_TO, ...own }, Object.keys(own), [...Object.keys(HOW_TO), ...Object.keys(own)])).toEqual([]);
  });

  it("a click reaches GA with the game and the place", () => {
    expect(normalizeEvent("recommendation_click", { source: "big_games", from: "home", activity: "big:shakrain", position: 1 })).toEqual({
      name: "recommendation_click",
      params: { source: "big_games", from: "home", activity: "big:shakrain", position: 1 },
    });
  });
});
