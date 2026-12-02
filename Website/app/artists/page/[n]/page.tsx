import { notFound } from "next/navigation";
import RosterGrid from "@/components/RosterGrid";
import { fetchRoster } from "@/lib/teos";
import { pageSlices } from "@/scripts/write-redirects.mjs";

/* Roster pages 2+ (site completion B2, 2026-12-02). Page 1 is /artists/. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const { artists } = await fetchRoster();
  const pages = pageSlices(artists).length;
  // A static export needs at least one param; page 2 renders a 404 when there is only one page.
  return Array.from({ length: Math.max(1, pages - 1) }, (_, i) => ({ n: String(i + 2) }));
}

export default async function ArtistsPageN({ params }: { params: { n: string } }) {
  const { artists } = await fetchRoster();
  const pages = pageSlices(artists);
  const n = Number(params.n);
  if (!Number.isInteger(n) || n < 2 || n > pages.length) notFound();
  return <RosterGrid artists={pages[n - 1]} page={n} pages={pages.length} />;
}
