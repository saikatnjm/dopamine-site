import { notFound } from "next/navigation";
import { TrackClicks } from "@/components/blog/track-clicks";
import { BigGamePicture, BigGamePlay } from "@/components/games/big-games";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { HowToContent } from "@/components/seo/how-to";
import { JsonLd } from "@/components/seo/json-ld";
import { accentText, card } from "@/components/ui/styles";
import { getBigGame, liveBigGames } from "@/data/big-games";
import { fmt, t } from "@/lib/i18n/core";
import { getI18n } from "@/lib/i18n/server";
import { activityLd } from "@/lib/seo";
import { bigGameMetadata } from "@/lib/seo-pages";

// Intro pages for live big games (data/big-games.ts). Hottogol's own games have
// their own static folders next to this one, which win over [slug].

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return liveBigGames().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props) {
  return bigGameMetadata((await params).slug);
}

export default async function BigGamePage({ params }: Props) {
  const [{ slug }, { lang, d }] = await Promise.all([params, getI18n()]);
  const game = getBigGame(slug);
  if (!game) notFound();
  const name = t(game.title, lang);
  const url = t(game.url, lang);
  const path = `/games/${game.slug}`;
  const play = (
    <BigGamePlay url={url} accent={game.accent} label={fmt(d.bigGamesPlayLabel, { name })}>
      {d.bigGamesPlay}
    </BigGamePlay>
  );

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-16 pt-6">
      <JsonLd ld={activityLd(path, { "@type": "VideoGame", name, description: t(game.teaser, lang), genre: game.genre, playMode: "SinglePlayer", sameAs: t(game.url, "bn") }, lang)} />
      <Breadcrumbs items={[{ name: d.navGames, path: "/games" }, { name }]} />
      <header className="mb-6 mt-4">
        <p className={`text-sm font-bold uppercase tracking-wide ${accentText[game.accent]}`}>🧠 {d.bigGamesProduct}</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold leading-tight tracking-tight">
          {game.emoji} {name}
        </h1>
        <p className="mt-2 text-lg text-ink-muted">{t(game.teaser, lang)}</p>
      </header>
      <TrackClicks source="big_games" from="intro" hrefs={{ [url]: `big:${game.slug}` }}>
        <div className={`${card} overflow-hidden`}>
          <div className="border-b-2 border-ink">
            <BigGamePicture game={game} lang={lang} eager />
          </div>
          <div className="p-5 text-center">
            {play}
            <p className="mt-3 text-sm text-ink-muted">{d.bigGamesNewTab}</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 text-lg leading-relaxed">
          {game.about.map((p, i) => (
            <p key={i}>{t(p, lang)}</p>
          ))}
        </div>
        <HowToContent id={`how-${game.slug}`} name={name} howTo={game.howTo} />
        <div className="mt-10 text-center">{play}</div>
      </TrackClicks>
    </main>
  );
}
