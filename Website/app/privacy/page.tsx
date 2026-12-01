import { CHILDREN_BODY, CHILDREN_HEADING, PRIVACY_EMAIL, PRIVACY_NOTICE_VERSION } from "../../lib/privacyCopy";

export default function PrivacyPage() {
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="section-heading mb-8" style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>Privacy Policy</h1>
        <div className="font-body text-white/40 leading-relaxed space-y-6 text-sm">
          <p><strong className="text-white/70">Effective Date:</strong> 27 November 2026</p>
          <p>TáraDomeMusik Limited (RC 1903598), #5/7 Ademola Street, Ikoyi, Lagos, Nigeria (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) operates taradomemusik.com and is responsible for your personal data. This Privacy Policy describes how we collect, use, and share information about you when you use our website and services.</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">Information We Collect</h2>
          <p>We collect information you provide directly, such as your name, email address, and any messages you send through our contact or subscription forms. We also automatically collect certain technical information including your IP address, browser type, and pages visited.</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">How We Use Your Information</h2>
          <p>We use collected information to operate and improve our services, send you updates about new releases and events (with your consent), respond to your inquiries, and analyze usage patterns to improve user experience.</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">Data Sharing</h2>
          <p>We do not sell your personal information. We may share information with service providers who help us operate our platform (such as email delivery services and analytics tools), or as required by law.</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">{CHILDREN_HEADING}</h2>
          <p>{CHILDREN_BODY}</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us at {PRIVACY_EMAIL}. You can unsubscribe from marketing emails at any time using the link in each email.</p>
          <h2 className="font-display text-xl font-bold text-white pt-4">Contact</h2>
          <p>For privacy-related questions, contact us at <a href={"mailto:" + PRIVACY_EMAIL} className="text-ember-400 no-underline">{PRIVACY_EMAIL}</a>.</p>
          <p className="text-white/25 pt-4">Notice version: {PRIVACY_NOTICE_VERSION}</p>
          <p className="text-white/20 pt-4">© 2026 TáraDomeMusik Limited. All rights reserved.</p>
        </div>
      </div>
    </section>
  );
}
