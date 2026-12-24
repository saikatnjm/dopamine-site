import { ExcusesFromUrl } from "@/components/excuses/excuse-generator";
import { excuseCopy as copy } from "@/data/excuses";
import { t } from "@/lib/i18n/core";
import { getI18n } from "@/lib/i18n/server";
import { RelatedLinks } from "@/components/related/related-links";
import { staticPageMetadata } from "@/lib/seo-pages";
import { pageSeo } from "@/lib/seo-text";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { activityLd } from "@/lib/seo";
import { HowToPlay } from "@/components/seo/how-to";

export const generateMetadata = () => staticPageMetadata("excuses", "/excuses");

export default async function ExcusesPage() {
  const { lang } = await getI18n();


  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Hottogol Excuse Generator",
    description: pageSeo("excuses", lang).description,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Any (web browser)",
    isAccessibleForFree: true,
    inLanguage: ["en", "bn"],
  };

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-16 pt-6">
      <JsonLd ld={activityLd("/excuses", jsonLd, lang)} />
      <Breadcrumbs items={[{ name: t(copy.title, lang) }]} />
      <header className="mb-6 mt-4">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
          😂 {t(copy.title, lang)}
        </h1>
        <p className="mt-2 text-lg text-ink-muted">{t(copy.lead, lang)}</p>
      </header>
      <ExcusesFromUrl />
      <HowToPlay activity="p:excuses" name={t(copy.title, lang)} />
      <RelatedLinks current="p:excuses" />
    </main>
  );
}
