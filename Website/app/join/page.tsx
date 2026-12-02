import Link from "next/link";
import FanListForm from "@/components/FanListForm";
import { fetchRoster } from "@/lib/teos";

/* The nav's JOIN page (site completion B3, 2026-12-02). Membership is per artist and its tiers and prices live in
 * TEOS, so this page invents none: it sends fans to each artist's Membership tab and keeps the free email sign-up
 * (age question + news opt-in, posting to TEOS). Until 2026-12-02 it showed tiers and prices TEOS does not have. */
export default async function JoinPage() {
  const { artists } = await fetchRoster();
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-5xl mx-auto text-center">
        <span className="section-label text-sand-200">Fan Club</span>
        <h1 className="section-heading mt-2 mb-4" style={{ fontSize: "clamp(36px, 5vw, 56px)" }}>Join the Movement.</h1>
        <p className="font-body text-white/40 text-base max-w-lg mx-auto mb-12">
          Every artist runs their own inner circle. Pick an artist to see their membership tiers, or join the free fan list below.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
          {artists.map((a) => (
            <Link key={a.slug} href={`/artists/${a.slug}/#membership`} className="card-surface p-6 no-underline flex items-center gap-4 hover:border-white/20 transition-colors">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {a.heroImage ? <img src={a.heroImage} alt="" className="w-16 h-16 rounded-xl object-cover object-top" /> : null}
              <span>
                <span className="block font-display text-xl font-bold text-white">{a.name}</span>
                <span className="block font-body text-sm" style={{ color: a.brandColor }}>See {a.name}&apos;s membership →</span>
              </span>
            </Link>
          ))}
        </div>
        <div id="join-free" className="max-w-2xl mx-auto mt-16 pt-12 border-t border-white/[0.06] scroll-mt-28">
          <h2 className="font-display text-2xl font-bold text-white mb-3">Join Free</h2>
          <p className="font-body text-sm text-white/40 mb-6">Newsletter, new release alerts and the fan community, by email. Pick an artist.</p>
          <FanListForm artists={artists.map((a) => ({ slug: a.slug, name: a.name }))} form="fan-list" button="Join Free" />
        </div>
      </div>
    </section>
  );
}
