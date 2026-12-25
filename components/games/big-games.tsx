import Image from "next/image";
import { TrackClicks } from "@/components/blog/track-clicks";
import Link from "@/components/i18n/link";
import { accentBg, btnGhost, btnPrimary, card } from "@/components/ui/styles";
import { bigGames, liveBigGames, type BigGame } from "@/data/big-games";
import { fmt, t, type Lang } from "@/lib/i18n/core";
import { getDictionary } from "@/lib/i18n/dictionary";

/** Play link of each live big game → its analytics key. */
const playHrefs = (lang: Lang) => Object.fromEntries(liveBigGames().map((g) => [t(g.url, lang), `big:${g.slug}`]));

/**
 * "বড় গেম": Hottogol games on their own sites (data/big-games.ts). A live card
 * opens the game in a new tab; one that isn't live says "আসছে" and links nowhere.
 */
export function BigGames({ lang, from }: { lang: Lang; from: "home" | "games" }) {
  const d = getDictionary(lang);
  return (
    <section aria-labelledby="big-games-title">
      <h2 id="big-games-title" className="font-display text-3xl font-extrabold sm:text-4xl">
        {d.bigGamesTitle}
      </h2>
      <p className="mt-1 text-ink-muted">{d.bigGamesSub}</p>
      <TrackClicks source="big_games" from={from} hrefs={playHrefs(lang)}>
        <ul className="mt-5 grid gap-6 md:grid-cols-3">
          {bigGames.map((g) => (
            <li key={g.slug}>
              <BigGameCard game={g} lang={lang} eager={from === "games"} />
            </li>
          ))}
        </ul>
      </TrackClicks>
    </section>
  );
}

/** `eager`: the picture is near the top of the page, so load it at once. */
function BigGameCard({ game: g, lang, eager }: { game: BigGame; lang: Lang; eager: boolean }) {
  const d = getDictionary(lang);
  const title = t(g.title, lang);
  return (
    <article className={`${card} flex h-full flex-col overflow-hidden`}>
      <div className="relative border-b-2 border-ink">
        {g.live ? (
          // The play button below is the accessible link; this one is for thumbs and mice.
          <a href={t(g.url, lang)} target="_blank" rel="noopener" tabIndex={-1} aria-hidden>
            <BigGamePicture game={g} lang={lang} eager={eager} />
          </a>
        ) : (
          <BigGamePicture game={g} lang={lang} eager={eager} />
        )}
        {!g.live && (
          <span className="absolute right-3 top-3 rotate-3 rounded-pill border-2 border-ink bg-marigold px-3 py-0.5 text-sm font-extrabold shadow-pop">
            {d.bigGamesSoon}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">🧠 {d.bigGamesProduct}</p>
        <h3 className="mt-1 font-display text-2xl font-extrabold leading-tight">
          <span aria-hidden>{g.emoji}</span> {title}
        </h3>
        <p className="mt-1 flex-1 text-ink-muted">{t(g.teaser, lang)}</p>
        {g.live && (
          <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2">
            <BigGamePlay url={t(g.url, lang)} accent={g.accent} label={fmt(d.bigGamesPlayLabel, { name: title })}>
              {d.bigGamesPlay}
            </BigGamePlay>
            <Link href={`/games/${g.slug}`} aria-label={fmt(d.howToTitle, { name: title })} className={btnGhost}>
              {d.bigGamesHow}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

export function BigGamePicture({ game: g, lang, eager = false }: { game: BigGame; lang: Lang; eager?: boolean }) {
  // unoptimized: already small WebP, so no server work per image.
  return <Image src={g.picture} alt={t(g.pictureAlt, lang)} width={800} height={450} unoptimized loading={eager ? "eager" : "lazy"} className="aspect-video w-full object-cover" />;
}

/** Opens the game's own site in a new tab, so Hottogol stays open. */
export function BigGamePlay({ url, accent, label, children }: { url: string; accent: BigGame["accent"]; label: string; children: React.ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noopener" aria-label={label} className={`${btnPrimary} ${accentBg[accent]}`}>
      {children}
    </a>
  );
}
