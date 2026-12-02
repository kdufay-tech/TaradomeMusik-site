import type { Metadata } from "next";

/* The artist sign-in doorway (site completion B4, 2026-12-02). Artists sign in to their own TEOS workspace; the site
 * never handles passwords. portal.taradomemusik.com/artist is the "TDM Artist" phone app: installing it from there
 * puts a TáraDomeMusik Artist icon on the home screen. */
export const metadata: Metadata = {
  title: "Artist Login — TáraDomeMusik",
  description: "Sign in to your TáraDomeMusik artist workspace.",
  robots: { index: false, follow: false },
};

const APP = "https://portal.taradomemusik.com/artist";

export default function ArtistLoginPage() {
  const step = "font-body text-sm text-white/55 leading-relaxed";
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-2xl mx-auto">
        <span className="section-label text-ember-400">For our artists</span>
        <h1 className="section-heading mt-2 mb-4" style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>Artist Login.</h1>
        <p className="font-body text-white/45 text-base leading-relaxed mb-8">
          Your workspace is where you follow your releases, assets, tasks and messages with the label. Your access is set
          up by the label when you join, so you only ever see your own work.
        </p>
        <a href={APP} className="inline-block bg-ember-400 text-white px-8 py-3.5 rounded-lg text-sm font-semibold font-body no-underline hover:bg-ember-500 transition-colors">
          Sign in to your workspace →
        </a>

        <div className="card-surface p-6 mt-12">
          <h2 className="font-display text-xl font-bold text-white mb-1">Put it on your phone</h2>
          <p className={step + " mb-4"}>Open the workspace once on your phone and add it to your home screen. It opens like an app, with the TDM Artist icon.</p>
          <h3 className="font-body text-xs text-white/40 tracking-wide uppercase mb-2">iPhone</h3>
          <ol className={step + " list-decimal pl-5 space-y-1 mb-5"}>
            <li>Open <a href={APP} className="underline">{APP.replace("https://", "")}</a> in Safari.</li>
            <li>Tap Share (the square with an arrow).</li>
            <li>Tap Add to Home Screen, then Add.</li>
          </ol>
          <h3 className="font-body text-xs text-white/40 tracking-wide uppercase mb-2">Android</h3>
          <ol className={step + " list-decimal pl-5 space-y-1 mb-4"}>
            <li>Open <a href={APP} className="underline">{APP.replace("https://", "")}</a> in Chrome.</li>
            <li>Tap ⋮ (top right).</li>
            <li>Tap Install app (or Add to Home screen).</li>
          </ol>
          <p className={step}>Add it from that page before you sign in, so the icon is TDM Artist and not the staff TEOS icon.</p>
        </div>

        <div className="mt-10 space-y-2">
          <p className={step}>Forgot your password? Use <b>Forgot password</b> on the sign-in page.</p>
          <p className={step}>No login yet, or locked out? Email <a href="mailto:info@taradomemusik.com" className="underline">info@taradomemusik.com</a>.</p>
          <p className={step}>Not signed with us yet? <a href="/studio/" className="underline">Submit your music</a>.</p>
        </div>
      </div>
    </section>
  );
}
