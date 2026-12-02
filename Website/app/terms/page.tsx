import type { Metadata } from "next";
import { SITE } from "../../lib/data";

/* Terms of Use (site completion B4, 2026-12-02). The footer's "Terms of Use" used to open the privacy page. */
export const metadata: Metadata = { title: "Terms of Use — TáraDomeMusik" };

export default function TermsPage() {
  const h = "font-display text-xl font-bold text-white pt-4";
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="section-heading mb-8" style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>Terms of Use</h1>
        <div className="font-body text-white/40 leading-relaxed space-y-6 text-sm">
          <p><strong className="text-white/70">Effective Date:</strong> 2 December 2026</p>
          <p>
            taradomemusik.com is operated by TáraDomeMusik Limited (RC 1903598), {SITE.address} (&ldquo;we,&rdquo; &ldquo;us&rdquo;).
            By using this website you agree to these terms. If you do not agree, please do not use the site.
          </p>
          <h2 className={h}>Using the site</h2>
          <p>You may browse, listen and take part in our artists&apos; communities for your own personal, non-commercial use. Do not misuse the site: no attempts to break or overload it, to reach accounts or data that are not yours, or to collect other people&apos;s information.</p>
          <h2 className={h}>Fan sign-ups, memberships and purchases</h2>
          <p>Membership tiers, merchandise and event tickets are offered per artist. Prices are shown before you pay; payment is handled by our payment providers on a secure checkout page. A monthly membership renews until you cancel; you can cancel at any time and keep your access until the end of the period you have paid for. Email news is sent only if you opt in and confirm, and every email has an unsubscribe link.</p>
          <h2 className={h}>Community rules</h2>
          <p>Be respectful. No harassment, hate, threats, spam, sexual content, or sharing other people&apos;s personal details. We may remove posts and suspend access to a community that break these rules.</p>
          <h2 className={h}>Music, artwork and trademarks</h2>
          <p>All music, recordings, artwork, photos, videos and names on this site belong to our artists, to TáraDomeMusik or to their licensors. You may not copy, re-upload, sell or use them commercially without written permission. Streaming links take you to the platforms&apos; own terms.</p>
          <h2 className={h}>Artist submissions</h2>
          <p>When you submit music through the Studio page, you confirm it is your own work or that you have the right to share it. Submitting does not transfer any rights to us, and we are not obliged to respond to or sign any submission.</p>
          <h2 className={h}>Liability</h2>
          <p>The site is provided as it is. To the extent the law allows, we are not liable for indirect or consequential loss arising from use of the site, or for third-party sites we link to. Nothing in these terms limits liability that cannot be limited by law.</p>
          <h2 className={h}>Governing law</h2>
          <p>Matters arising in Africa are governed by the laws of the Federal Republic of Nigeria, with disputes resolved by arbitration in Lagos. Matters arising anywhere else are governed by the laws of the State of Georgia, USA, with disputes resolved by arbitration in the USA.</p>
          <h2 className={h}>Changes and contact</h2>
          <p>We may update these terms; the effective date above shows the current version. Questions: <a href="mailto:legal@taradomemusik.com" className="text-ember-400 no-underline">legal@taradomemusik.com</a>. How we handle personal data is in our <a href="/privacy/" className="text-ember-400 no-underline">Privacy Policy</a>.</p>
          <p className="text-white/20 pt-4">© 2026 TáraDomeMusik Limited. All rights reserved.</p>
        </div>
      </div>
    </section>
  );
}
