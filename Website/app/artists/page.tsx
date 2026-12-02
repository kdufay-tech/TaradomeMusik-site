import RosterGrid from "@/components/RosterGrid";
import { fetchRoster } from "@/lib/teos";
import { pageSlices } from "@/scripts/write-redirects.mjs";

/* Roster page 1 (site completion B2, 2026-12-02): TEOS artists for this site, 24 per page. */
export default async function ArtistsPage() {
  const { artists } = await fetchRoster();
  const pages = pageSlices(artists);
  return <RosterGrid artists={pages[0]} page={1} pages={pages.length} />;
}
