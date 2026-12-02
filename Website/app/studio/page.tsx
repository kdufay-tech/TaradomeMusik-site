import IntakeForm from "@/components/IntakeForm";

export default function StudioPage() {
  return (
    <section className="min-h-screen bg-ink-950 pt-28 pb-24 px-6">
      <div className="max-w-2xl mx-auto">
        <span className="section-label text-ember-400">Submit</span>
        <h1 className="section-heading mt-2 mb-4" style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>Artist Intake</h1>
        <p className="font-body text-white/40 text-sm mb-10 leading-relaxed">
          TáraDomeMusik is selectively expanding our roster. If your sound aligns with our vision — African artistry with global reach — we want to hear from you.
        </p>
        {/* Was a form posting to an API route this static site does not have (every application was lost). */}
        <IntakeForm />
      </div>
    </section>
  );
}
