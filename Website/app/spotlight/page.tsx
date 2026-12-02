import Link from "next/link";
import { fetchRoster, spotlight } from "@/lib/teos";

/* Spotlight: the artist with the newest release, from TEOS (site completion B3, 2026-12-02). */
export default async function SpotlightPage() {
  const { artists, releases } = await fetchRoster();
  const featured = spotlight(artists);
  const latest = releases.find((r) => r.artistSlug === featured.slug);
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-6xl mx-auto">
        <span className="section-label text-ember-400">Spotlight · {featured.name}</span>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={featured.heroImage} alt={featured.name} className="absolute inset-0 h-full w-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
            <div className="absolute top-4 left-4 brand-pill text-[10px]">✦ Featured Artist</div>
          </div>
          <div>
            <h1 className="font-display text-5xl font-bold text-white mb-2">{featured.name}</h1>
            <p className="font-body text-sm text-white/40 mb-6">{featured.subGenre}</p>
            {featured.tagline ? (
              <blockquote className="font-display italic text-xl text-white/70 border-l-2 pl-4 mb-6" style={{ borderColor: featured.brandColor }}>
                &ldquo;{featured.tagline}&rdquo;
              </blockquote>
            ) : null}
            <p className="font-body text-sm text-white/40 leading-relaxed mb-4">{featured.shortBio}</p>
            {latest ? (
              <p className="font-body text-sm text-white/40 leading-relaxed mb-8">Latest release: <span className="text-white/70">{latest.title}</span>{latest.date ? " · " + latest.date : ""}</p>
            ) : null}
            <div className="flex gap-3 flex-wrap">
              <Link href="/join/" className="bg-ember-400 text-white px-6 py-3 rounded-lg text-sm font-semibold font-body no-underline hover:bg-ember-500 transition-colors">Join the fan list</Link>
              <Link href={`/artists/${featured.slug}/`} className="border border-white/15 text-white px-6 py-3 rounded-lg text-sm font-semibold font-body no-underline hover:border-white/30 transition-colors">Full Profile →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
