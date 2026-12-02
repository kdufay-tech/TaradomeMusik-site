import Image from "next/image";
import Link from "next/link";
import { ECOSYSTEM, SITE } from "@/lib/data";
import { fetchRoster, spotlight, type RosterArtist, type RosterRelease } from "@/lib/teos";
import ReleasePlayer from "@/components/ReleasePlayer";
import FanListForm from "@/components/FanListForm";

/* ════════════════════════════════════════════════════════════
   HERO
   ════════════════════════════════════════════════════════════ */
function Hero({ ticker }: { ticker: string[] }) {
  return (
    <section className="relative min-h-screen flex flex-col justify-center items-center text-center overflow-hidden px-6 pt-28 pb-20"
      style={{
        background: `
          radial-gradient(ellipse 80% 60% at 50% 40%, rgba(255,106,61,0.07) 0%, transparent 70%),
          radial-gradient(ellipse 60% 50% at 20% 80%, rgba(47,230,184,0.03) 0%, transparent 60%),
          #07070a
        `,
      }}
    >
      <div className="grain-overlay" />

      {/* Institution badge */}
      <div className="brand-pill mb-8 relative z-10 opacity-0 animate-fade-up">
        <span className="w-1.5 h-1.5 rounded-full bg-jade-400" style={{ boxShadow: "0 0 8px #2fe6b8" }} />
        A Music Institution · Est. 2021
      </div>

      {/* Headline */}
      <h1 className="font-display font-bold text-white leading-[1.05] tracking-tight mb-6 relative z-10 opacity-0 animate-fade-up-delay"
        style={{ fontSize: "clamp(42px, 7vw, 88px)" }}
      >
        African Artistry.
        <br />
        <span className="text-gradient-warm">Global Legacy.</span>
      </h1>

      {/* Subheadline */}
      <p className="font-body text-white/50 leading-relaxed max-w-lg mb-10 relative z-10 opacity-0 animate-fade-up-delay-2"
        style={{ fontSize: "clamp(15px, 2vw, 18px)" }}
      >
        {SITE.description}
      </p>

      {/* CTAs */}
      <div className="flex gap-4 flex-wrap justify-center relative z-10 opacity-0 animate-fade-up-delay-2">
        <Link href="/artists"
          className="bg-white text-ink-950 px-8 py-3.5 rounded-lg text-sm font-semibold font-body tracking-wide no-underline hover:bg-white/90 transition-colors"
        >
          Discover Artists
        </Link>
        <Link href="/releases"
          className="border border-white/15 text-white px-8 py-3.5 rounded-lg text-sm font-semibold font-body tracking-wide no-underline hover:border-white/30 transition-colors"
        >
          Listen Now
        </Link>
      </div>

      {/* Scrolling ticker */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden h-10 border-t border-white/[0.04] flex items-center">
        <div className="flex gap-12 animate-ticker whitespace-nowrap text-white/20 text-xs font-body tracking-[0.1em] uppercase font-medium">
          {Array(4).fill(null).map((_, i) => (
            <span key={i} className="flex gap-12">
              {ticker.map((t) => <span key={t}>✦ {t}</span>)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   ARTIST CARDS
   ════════════════════════════════════════════════════════════ */
function ArtistCard({ artist, index }: { artist: RosterArtist; index: number }) {
  return (
    <Link
      href={`/artists/${artist.slug}/`}
      className="group block no-underline"
      style={{ animationDelay: `${index * 0.2}s` }}
    >
      <div
        className="artist-card group-hover:border-white/20"
        style={{
          ["--brand" as string]: artist.brandColor,
        }}
      >
        {/* Photo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={artist.heroImage}
          alt={artist.name}
          loading={index === 0 ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="w-[3px] h-4 rounded-sm"
              style={{ background: artist.brandColor }}
            />
            <span className="text-white/50 text-[11px] font-body tracking-[0.1em] uppercase">
              {artist.subGenre}
            </span>
          </div>
          <h3 className="font-display text-[28px] font-bold text-white mb-1">
            {artist.name}
          </h3>
          <p
            className="font-body text-[13px] mt-1 italic"
            style={{ color: artist.brandColor }}
          >
            &ldquo;{artist.tagline}&rdquo;
          </p>
        </div>
      </div>
    </Link>
  );
}

function ArtistsSection({ artists }: { artists: RosterArtist[] }) {
  return (
    <section className="bg-ink-950 py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-baseline justify-between mb-12">
          <div>
            <span className="section-label text-ember-400">Our Roster</span>
            <h2 className="section-heading mt-2">The Artists.</h2>
          </div>
          <Link href="/artists" className="nav-link border-b border-white/10 pb-0.5 no-underline">
            Full Roster →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {artists.slice(0, 4).map((a, i) => (
            <ArtistCard key={a.slug} artist={a} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   Latest releases
   ════════════════════════════════════════════════════════════ */
function ReleaseCard({ release, index }: { release: RosterRelease; index: number }) {
  return (
    <div style={{ animationDelay: `${index * 0.15}s` }}>
      <ReleasePlayer
        title={release.title}
        artistName={release.artistName}
        date={release.date}
        type={release.type}
        coverImage={release.coverImage}
        brandColor={release.brandColor}
        spotifyId={release.spotifyId}
        spotifyType={release.spotifyType}
        presave={release.presave}
        dsps={release.dsps}
      />
    </div>
  );
}

function ReleasesSection({ releases }: { releases: RosterRelease[] }) {
  return (
    <section className="bg-ink-900 py-24 px-6 border-t border-white/[0.04]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <span className="section-label text-jade-400">New Music</span>
          <h2 className="section-heading mt-2">Latest Releases.</h2>
          <p className="font-body text-sm text-white/35 mt-3">
            Tap to preview (up to 60 seconds) — jump directly to your streaming platform.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {releases.slice(0, 8).map((r, i) => (
            <ReleaseCard key={r.artistSlug + r.title} release={r} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   INSTITUTION / PILLARS
   ════════════════════════════════════════════════════════════ */
const PILLARS = [
  { label: "Artist-Centricity", desc: "Artists are primary stakeholders in every decision we make.", icon: "◇" },
  { label: "Masters Ownership", desc: "Artists retain their catalog. Always. No exceptions.", icon: "✦" },
  { label: "Data-Informed Creativity", desc: "Fan analytics combined with instinct and cultural knowledge.", icon: "◈" },
  { label: "Operational Excellence", desc: "Repeatable systems that scale with the roster.", icon: "❖" },
];

function InstitutionSection({ artistCount, releaseCount }: { artistCount: number; releaseCount: number }) {
  return (
    <section className="bg-ink-950 py-24 px-6 border-t border-white/[0.04]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <span className="section-label text-sand-200">The Institution</span>
          <h2 className="section-heading mt-2">Not just a label. A legacy.</h2>
          <p className="font-body text-base text-white/45 max-w-xl leading-relaxed mt-4">
            TáraDomeMusik was founded on a conviction: African artists deserve
            more than a platform — they deserve a partner who fights for ownership,
            invests in development, and builds toward generational wealth.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((p) => (
            <div key={p.label} className="glass-tile p-6" style={{ "--glow": "rgba(212, 189, 140, 0.12)" } as React.CSSProperties}>
              <span className="text-xl text-sand-200 block mb-3 relative z-20">{p.icon}</span>
              <h4 className="font-body text-[15px] font-semibold text-white mb-1.5 relative z-20">
                {p.label}
              </h4>
              <p className="font-body text-[13px] text-white/35 leading-relaxed relative z-20">
                {p.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-16 mt-16 flex-wrap">
          {[
            { val: "2021", label: "Founded" },
            { val: String(artistCount), label: "Artists on Roster" },
            { val: String(releaseCount), label: "Releases Out Now" },
            { val: "Lagos", label: "Headquarters" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-3xl font-bold text-white">
                {s.val}
              </div>
              <div className="font-body text-[11px] text-white/30 tracking-[0.12em] uppercase mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SPOTLIGHT (Artist of the Month)
   ════════════════════════════════════════════════════════════ */
function SpotlightSection({ featured }: { featured: RosterArtist }) {
  return (
    <section className="bg-ink-900 py-24 px-6 border-t border-white/[0.04]">
      <div className="max-w-6xl mx-auto">
        <span className="section-label text-ember-400">
          Spotlight · {featured.name}
        </span>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Photo */}
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={featured.heroImage} alt={featured.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 to-transparent" />
            <div className="absolute top-4 left-4 brand-pill text-[10px]">
              ✦ Featured Artist
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-display text-4xl font-bold text-white mb-2">
              {featured.name}
            </h3>
            <p className="font-body text-sm text-white/40 mb-6">
              {featured.subGenre}
            </p>
            <blockquote
              className="font-display italic text-xl text-white/70 border-l-2 pl-4 mb-6"
              style={{ borderColor: featured.brandColor }}
            >
              &ldquo;{featured.tagline}&rdquo;
            </blockquote>
            <p className="font-body text-sm text-white/40 leading-relaxed mb-8">
              {featured.shortBio}
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/join"
                className="bg-ember-400 text-white px-6 py-3 rounded-lg text-sm font-semibold font-body no-underline hover:bg-ember-500 transition-colors"
              >
                Join the fan list
              </Link>
              <Link
                href={`/artists/${featured.slug}/`}
                className="border border-white/15 text-white px-6 py-3 rounded-lg text-sm font-semibold font-body no-underline hover:border-white/30 transition-colors"
              >
                Full Profile →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   FAN CTA
   ════════════════════════════════════════════════════════════ */
function FanCTASection({ artists }: { artists: RosterArtist[] }) {
  return (
    <section className="bg-ink-950 py-20 px-6 border-t border-white/[0.04]">
      <div className="max-w-2xl mx-auto text-center">
        <h3 className="font-display text-2xl font-bold text-white mb-3">
          Join the Fan List
        </h3>
        <p className="font-body text-sm text-white/40 mb-6">
          Early drops, behind-the-scenes and VIP access, by email. Pick an artist.
        </p>
        {/* Was a POST to a CRM route this static site does not have (404). TEOS privacy phase 1. */}
        <FanListForm artists={artists.map((a) => ({ slug: a.slug, name: a.name }))} form="fan-list" button="Join Free" />
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   ECOSYSTEM BAR
   ════════════════════════════════════════════════════════════ */
function EcosystemBar() {
  return (
    <section className="bg-ink-800 py-16 px-6 border-t border-white/[0.04]">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-8">
        {/* Parent brand */}
        <div className="flex items-center gap-4">
          <Image
            src={SITE.parentLogo}
            alt="TáraDome Entertainment Group"
            width={180}
            height={60}
            className="object-contain opacity-70 hover:opacity-100 transition-opacity duration-500"
          />
        </div>
        <span className="font-body text-xs text-white/30 tracking-[0.1em] uppercase">
          Part of TáraDome Entertainment Group
        </span>

        {/* Division logos */}
        <div className="flex gap-4 flex-wrap justify-center">
          {ECOSYSTEM.map((d) => (
            <a
              key={d.name}
              href={d.url}
              target={d.url.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className={`eco-logo-link ${!d.active ? "eco-logo-link--inactive" : ""}`}
            >
              <Image
                src={d.logo}
                alt={d.name}
                width={130}
                height={38}
                className="object-contain"
              />
              {d.url.startsWith("http") && (
                <span className="absolute top-1.5 right-2 text-[9px] text-white/20 font-body">↗</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════════════════════ */
export default async function HomePage() {
  // Site completion B3 (2026-12-02): everything below comes from TEOS (fallback roster if TEOS is unreachable).
  const { artists, releases } = await fetchRoster();
  const ticker = releases.slice(0, 4).map((r) => r.title + " — " + r.artistName);
  return (
    <>
      <Hero ticker={ticker.length ? ticker : artists.map((a) => a.name)} />
      <ArtistsSection artists={artists} />
      {releases.length ? <ReleasesSection releases={releases} /> : null}
      <InstitutionSection artistCount={artists.length} releaseCount={releases.length} />
      <SpotlightSection featured={spotlight(artists)} />
      <FanCTASection artists={artists} />
      <EcosystemBar />
    </>
  );
}
