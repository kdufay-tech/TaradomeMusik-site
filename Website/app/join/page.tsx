import Link from "next/link";
import { ARTISTS } from "@/lib/data";
import FanListForm from "@/components/FanListForm";

/* The nav's JOIN page. Until 2026-11-29 this was a static mock-up: no button did anything. Bronze (free) now
 * goes to the same sign-up form as the home page (age question + news opt-in, posting to TEOS); the paid tiers
 * are not on sale yet, so they show as unavailable instead of looking like buttons. */
export default function JoinPage() {
  const tiers = [
    { name: "Bronze", price: "Free", color: "#CD7F32", features: ["Newsletter access", "New release alerts", "Fan community"] },
    { name: "Silver", price: "$4/mo", color: "#C0C0C0", features: ["Everything in Bronze", "Early access to drops", "Behind-the-scenes content", "Exclusive merch discounts"] },
    { name: "Gold", price: "$12/mo", color: "#FFD700", features: ["Everything in Silver", "VIP event access", "Direct artist Q&A", "Limited edition collectibles", "Loyalty rewards"] },
  ];
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-5xl mx-auto text-center">
        <span className="section-label text-sand-200">Fan Club</span>
        <h1 className="section-heading mt-2 mb-4" style={{ fontSize: "clamp(36px, 5vw, 56px)" }}>Join the Movement.</h1>
        <p className="font-body text-white/40 text-base max-w-lg mx-auto mb-12">Choose your level of access. Every tier supports our artists directly.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((t) => (
            <div key={t.name} className="card-surface p-6 text-left">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-3 h-3 rounded-full" style={{ background: t.color }} />
                <h3 className="font-body text-lg font-semibold text-white">{t.name}</h3>
              </div>
              <p className="font-display text-3xl font-bold text-white mb-6">{t.price}</p>
              <ul className="space-y-2 mb-8">
                {t.features.map((f) => (
                  <li key={f} className="font-body text-sm text-white/40 flex items-start gap-2">
                    <span className="text-jade-400 mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>
              {t.price === "Free" ? (
                <Link href="#join-free" className="block w-full py-3 rounded-lg text-sm font-semibold font-body text-center text-white no-underline transition-colors border border-white/10 hover:bg-white/[0.06]">
                  Join Free
                </Link>
              ) : (
                <button type="button" disabled aria-disabled="true" className="w-full py-3 rounded-lg text-sm font-semibold font-body text-white/40 border border-white/10 cursor-not-allowed">
                  Coming Soon
                </button>
              )}
            </div>
          ))}
        </div>
        <div id="join-free" className="max-w-2xl mx-auto mt-16 pt-12 border-t border-white/[0.06] scroll-mt-28">
          <h2 className="font-display text-2xl font-bold text-white mb-3">Join Free</h2>
          <p className="font-body text-sm text-white/40 mb-6">Newsletter, new release alerts and the fan community, by email. Pick an artist.</p>
          <FanListForm artists={ARTISTS.map((a) => ({ slug: a.slug, name: a.name }))} form="fan-list" button="Join Free" />
        </div>
      </div>
    </section>
  );
}
