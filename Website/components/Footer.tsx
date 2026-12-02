import Link from "next/link";
import { SITE } from "@/lib/data";

/* One footer for every page (site completion B3, 2026-12-02): moved out of the home page into the layout. */
/* ════════════════════════════════════════════════════════════
   FOOTER
   ════════════════════════════════════════════════════════════ */
export default function Footer() {
  return (
    <footer className="bg-ink-950 pt-16 pb-8 px-6 border-t border-white/[0.04] font-body">
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        {/* Brand */}
        <div>
          <div className="mb-4">
            <span className="font-display text-[22px] font-bold text-white">
              TáraDome
            </span>
            <span className="text-[10px] font-bold text-ember-400 tracking-[0.2em] uppercase ml-1.5">
              MUSIK
            </span>
          </div>
          <p className="text-[13px] text-white/30 leading-relaxed max-w-[240px]">
            An African-owned music institution — building legacy, one release at a time.
          </p>
          {/* Social icons row */}
          <div className="flex gap-3 mt-4">
            {/* The label's own accounts only; each artist's accounts are on their artist page. */}
            {[
              { label: "Instagram", url: "https://www.instagram.com/taradomemusik_/" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-white/30 border border-white/[0.08] rounded-md px-2 py-1 no-underline hover:text-white/60 hover:border-white/20 transition-colors font-semibold tracking-wide"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>

        {/* Music */}
        <div>
          <h5 className="text-[11px] text-white/50 tracking-[0.12em] uppercase font-semibold mb-4">
            Music
          </h5>
          {[
            { label: "New Releases", href: "/releases" },
            { label: "Artists", href: "/artists" },
            { label: "Spotlight", href: "/spotlight" },
            { label: "Sync Licensing", href: "/contact" },
            { label: "Submit Music", href: "/studio" },
          ].map((l) => (
            <Link key={l.label} href={l.href} className="block text-[13px] text-white/30 no-underline mb-2.5 hover:text-white/60 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        {/* Company */}
        <div>
          <h5 className="text-[11px] text-white/50 tracking-[0.12em] uppercase font-semibold mb-4">
            Company
          </h5>
          {[
            { label: "About Us", href: "/about" },
            { label: "Contact", href: "/contact" },
            { label: "Studio", href: "/studio" },
            { label: "Privacy Policy", href: "/privacy/" },
            { label: "Terms of Use", href: "/terms/" },
            { label: "Artist Login", href: "/artist-login/" },
          ].map((l) => (
            <Link key={l.label} href={l.href} className="block text-[13px] text-white/30 no-underline mb-2.5 hover:text-white/60 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        {/* Contact */}
        <div>
          <h5 className="text-[11px] text-white/50 tracking-[0.12em] uppercase font-semibold mb-4">
            Contact
          </h5>
          <a href={`mailto:${SITE.email.general}`} className="block text-[13px] text-white/30 no-underline mb-2.5 hover:text-white/60 transition-colors">
            {SITE.email.general}
          </a>
          <a href={`mailto:${SITE.email.booking}`} className="block text-[13px] text-white/30 no-underline mb-2.5 hover:text-white/60 transition-colors">
            {SITE.email.booking}
          </a>
          <a href={`tel:${SITE.phone.lagos}`} className="block text-[13px] text-white/30 no-underline mb-2.5 hover:text-white/60 transition-colors">
            Lagos: +234 916 012 3499
          </a>
          <a href={`tel:${SITE.phone.usa}`} className="block text-[13px] text-white/30 no-underline mb-1 hover:text-white/60 transition-colors">
            USA: +1 678 379 8706
          </a>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.04] pt-6 flex justify-between items-center flex-wrap gap-4 max-w-6xl mx-auto">
        <span className="text-xs text-white/20">
          © 2026 TáraDome Entertainment Group. All rights reserved.
        </span>
        <div className="flex gap-4">
          <Link href="/privacy" className="text-xs text-white/20 no-underline hover:text-white/40 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms/" className="text-xs text-white/20 no-underline hover:text-white/40 transition-colors">
            Terms of Use
          </Link>
        </div>
      </div>
    </footer>
  );
}

