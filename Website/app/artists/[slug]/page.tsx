import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReleasePlayer from "../../../components/ReleasePlayer";
import JoinCommunity from "../../../components/JoinCommunity";
import UnlockContent from "../../../components/UnlockContent";
import MembershipTiers from "../../../components/MembershipTiers";
import ArtistTabs from "../../../components/ArtistTabs";
import MerchStore from "../../../components/MerchStore";
import GiveawaysBoard from "../../../components/GiveawaysBoard";
import EventsBoard from "../../../components/EventsBoard";
import CommunityChat from "../../../components/CommunityChat";
import { assertRosterReleasable, fetchArtistOrFallback, fetchRoster } from "../../../lib/teos";

const SITE = "https://taradomemusik.com";

const PLATFORM_LABEL: Record<string, string> = {
  spotify: "Spotify",
  applemusic: "Apple Music",
  apple: "Apple Music",
  audiomack: "Audiomack",
  boomplay: "Boomplay",
  youtube: "YouTube",
  youtubemusic: "YouTube Music",
  soundcloud: "SoundCloud",
  deezer: "Deezer",
  tidal: "Tidal",
  instagram: "Instagram",
  twitter: "X",
  x: "X",
  facebook: "Facebook",
  tiktok: "TikTok",
};

function plabel(k: string): string {
  return PLATFORM_LABEL[k] || k.charAt(0).toUpperCase() + k.slice(1);
}

// Preferred order for the hero "Listen" call-to-action.
const LISTEN_ORDER = [
  "spotify",
  "applemusic",
  "apple",
  "audiomack",
  "boomplay",
  "youtubemusic",
  "youtube",
  "soundcloud",
  "deezer",
  "tidal",
];

/* Static export: only pre-rendered (published) slugs exist; anything else 404s. */
export const dynamicParams = false;

export async function generateStaticParams() {
  // TEOS roster for this site; the fallback roster when TEOS is unreachable, so the build never has no pages.
  const roster = await fetchRoster();
  assertRosterReleasable(roster); // production: fail rather than ship a fallback or partial roster (final review I3)
  return roster.artists.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const a = await fetchArtistOrFallback(params.slug);
  if (!a) return { title: "Artist — TáraDomeMusik" };

  const url = `${SITE}/artists/${a.slug}/`;
  const title = `${a.name} — TáraDomeMusik`;
  const description = a.shortBio || a.tagline || `${a.name} on TáraDomeMusik.`;
  const image = a.heroImage || a.profileImage || undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      url,
      title,
      description,
      siteName: "TáraDomeMusik",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ArtistPage({
  params,
}: {
  params: { slug: string };
}) {
  const a = await fetchArtistOrFallback(params.slug);
  if (!a) notFound();

  // Primary "Listen" target for the hero CTA: first available streaming DSP.
  const socialKeys = Object.keys(a.socials);
  const listenKey =
    LISTEN_ORDER.find((k) => a.socials[k]) ||
    socialKeys.find((k) => !!a.socials[k]) ||
    "";
  const listenUrl = listenKey ? a.socials[listenKey] : a.website || "";
  const listenLabel = listenKey ? `Listen on ${plabel(listenKey)}` : "Official Site";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: a.name,
    url: `${SITE}/artists/${a.slug}/`,
    genre: a.genre || undefined,
    description: a.shortBio || a.tagline || undefined,
    image: a.heroImage || a.profileImage || undefined,
    sameAs: Object.values(a.socials).filter(Boolean),
  };

  // ─── Tab sections (only the ones with content are shown) ───
  const musicNode = a.releases.length ? (
    <section className="py-16 px-6 bg-ink-900">
      <div className="max-w-6xl mx-auto">
        <span className="section-label" style={{ color: a.brandColor }}>
          Discography
        </span>
        <h2 className="section-heading mt-2 mb-8">Releases</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {a.releases.map((r) => (
            <ReleasePlayer
              key={r.title}
              title={r.title}
              artistName={a.name}
              date={r.date}
              type={r.type}
              coverImage={r.coverImage}
              brandColor={r.brandColor}
              spotifyId={r.spotifyId}
              spotifyType={r.spotifyType}
              presave={r.presave}
              dsps={r.dsps}
            />
          ))}
        </div>
      </div>
    </section>
  ) : null;

  const membershipNode = a.tiers.length ? (
    <div>
      <MembershipTiers slug={a.slug} artistName={a.name} brandColor={a.brandColor} tiers={a.tiers} />
      <JoinCommunity slug={a.slug} artistName={a.name} brandColor={a.brandColor} />
    </div>
  ) : null;

  const vaultNode = a.tiers.length ? (
    <UnlockContent slug={a.slug} artistName={a.name} brandColor={a.brandColor} />
  ) : null;

  const merchNode = a.merch.length ? (
    <MerchStore slug={a.slug} artistName={a.name} brandColor={a.brandColor} items={a.merch} />
  ) : null;

  const giveawayNode = a.giveaways.length ? (
    <GiveawaysBoard slug={a.slug} artistName={a.name} brandColor={a.brandColor} items={a.giveaways} />
  ) : null;

  const eventsNode = a.events.length ? (
    <EventsBoard slug={a.slug} artistName={a.name} brandColor={a.brandColor} items={a.events} />
  ) : null;

  const communityNode = (
    <CommunityChat slug={a.slug} artistName={a.name} brandColor={a.brandColor} />
  );

  const galleryNode = a.gallery.length ? (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <span className="section-label" style={{ color: a.brandColor }}>
          Gallery
        </span>
        <h2 className="section-heading mt-2 mb-8">Visuals</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {a.gallery.slice(0, 12).map((src, i) => (
            <div key={src + i} className="relative aspect-square rounded-xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${a.name} photo ${i + 1}`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  ) : null;

  const aboutNode = (
    <div>
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <span className="section-label" style={{ color: a.brandColor }}>
              About
            </span>
            <h2 className="section-heading mt-2 mb-6">{a.name}</h2>
            {(a.longBio || a.shortBio)
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="font-body text-white/45 leading-relaxed mb-4">
                  {para}
                </p>
              ))}
            {a.genre || a.tags.length ? (
              <div className="flex gap-2 flex-wrap mt-6">
                {[a.genre, ...a.tags].filter(Boolean).map((tag, i) => (
                  <span
                    key={tag + i}
                    className="font-body text-[11px] tracking-wide text-white/55 border border-white/10 rounded-full px-3 py-1 capitalize"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            {Object.keys(a.socials).length ? (
              <div className="flex gap-3 flex-wrap mt-5">
                {Object.entries(a.socials).map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="dsp-badge no-underline hover:text-white/60 hover:border-white/20 transition-colors"
                  >
                    {plabel(platform)}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          {a.profileImage ? (
            <div className="relative aspect-square rounded-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.profileImage}
                alt={`${a.name} profile`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          ) : null}
        </div>
      </section>
      {!a.tiers.length ? (
        <JoinCommunity slug={a.slug} artistName={a.name} brandColor={a.brandColor} />
      ) : null}
    </div>
  );

  const sections = [
    musicNode && { id: "music", label: "Music", content: musicNode },
    eventsNode && { id: "events", label: "Events", content: eventsNode },
    { id: "community", label: "Community", content: communityNode },
    membershipNode && { id: "membership", label: "Membership", content: membershipNode },
    vaultNode && { id: "vault", label: "Vault", content: vaultNode },
    merchNode && { id: "merch", label: "Merch", content: merchNode },
    giveawayNode && { id: "giveaways", label: "Giveaways", content: giveawayNode },
    galleryNode && { id: "gallery", label: "Gallery", content: galleryNode },
    { id: "about", label: "About", content: aboutNode },
  ].filter(Boolean) as { id: string; label: string; content: React.ReactNode }[];

  return (
    <div className="min-h-screen bg-ink-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px]">
        {a.heroImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.heroImage}
            alt={a.name}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <div className="absolute inset-0" style={{ background: a.brandGradient }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 z-10">
          <div className="max-w-6xl mx-auto">
            {a.tagline ? (
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-[3px] h-5 rounded-sm"
                  style={{ background: a.brandColor }}
                />
                <span className="text-white/50 text-xs font-body tracking-[0.1em] uppercase">
                  {a.tagline}
                </span>
              </div>
            ) : null}
            <h1
              className="font-display text-white font-bold mb-2"
              style={{ fontSize: "clamp(48px, 8vw, 80px)" }}
            >
              {a.name}
            </h1>
            {a.subGenre ? (
              <p className="font-body text-lg text-white/50">{a.subGenre}</p>
            ) : null}
            {listenUrl ? (
              <a
                href={listenUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full font-body text-sm font-semibold text-ink-950 no-underline transition-transform hover:scale-[1.03]"
                style={{ background: a.brandColor }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
                {listenLabel}
              </a>
            ) : null}
            <p className="font-body text-xs text-white/40 mt-4">
              Are you {a.name}?{" "}
              <a href="/artist-login/" className="underline hover:text-white/70">Sign in</a>
            </p>
          </div>
        </div>
      </section>

      {/* Tabbed content */}
      <ArtistTabs sections={sections} brandColor={a.brandColor} />

      {/* Back link */}
      <div className="py-8 px-6 border-t border-white/[0.04]">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/artists"
            className="font-body text-sm text-white/30 no-underline hover:text-white/60 transition-colors"
          >
            ← Back to Artists
          </Link>
        </div>
      </div>
    </div>
  );
}
