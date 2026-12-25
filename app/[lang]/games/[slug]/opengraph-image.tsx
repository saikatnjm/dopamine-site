import { liveBigGames } from "@/data/big-games";
import { ogContentType, ogSize } from "@/lib/og";
import { bigGameOgImage } from "@/lib/og-cards";

// English only: Satori can't shape Bangla (see lib/og.tsx).
export const size = ogSize;
export const contentType = ogContentType;
export const alt = "A Hottogol game";

export function generateStaticParams() {
  return liveBigGames().map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return bigGameOgImage((await params).slug);
}
