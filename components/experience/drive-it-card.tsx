import Link from "@/components/i18n/link";
import { btnPrimary, card } from "@/components/ui/styles";
import { getI18n } from "@/lib/i18n/server";

// Many visitors reach the CNG and bus stories by searching for a driving game,
// so those pages point to the one you can really drive.
export async function DriveItCard() {
  const { d } = await getI18n();
  return (
    <aside className={`${card} mt-6 flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`}>
      <div>
        <p className="font-display text-xl font-extrabold">🛺 {d.driveItTitle}</p>
        <p className="mt-1 text-sm text-ink-muted">{d.driveItText}</p>
      </div>
      <Link href="/games/cng-driver" className={`${btnPrimary} w-full shrink-0 bg-cng sm:w-auto`}>
        {d.driveItCta}
      </Link>
    </aside>
  );
}
