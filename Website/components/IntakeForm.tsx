"use client";

import { useState } from "react";
import { TEOS_API } from "../lib/optin";
import { intakeBody, type IntakeFields } from "../lib/intake";

/* Artist intake (site completion B4, 2026-12-02). It used to POST to /api/artist-intake, which this static site does
 * not have, so every application was lost. It now posts JSON to TEOS /v1/public/artist-intake (V631): the application
 * lands in A&R prospects and the label's inbox is emailed. Applicants confirm they are 18 or over. "website" is a
 * honeypot for bots, hidden from people. method="post" keeps fields out of the URL even without JavaScript. */
const EMPTY: IntakeFields = { artistName: "", email: "", phone: "", location: "", country: "", genre: "", streaming: "", instagram: "", bio: "", website: "" };

const FIELDS: Array<{ key: keyof IntakeFields; label: string; type: string; required?: boolean; placeholder?: string }> = [
  { key: "artistName", label: "Artist / Stage Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "location", label: "City", type: "text" },
  { key: "country", label: "Country", type: "text" },
  { key: "genre", label: "Genre(s)", type: "text" },
  { key: "streaming", label: "Spotify / Streaming Link", type: "url", placeholder: "https://" },
  { key: "instagram", label: "Instagram", type: "url", placeholder: "https://instagram.com/…" },
];

export default function IntakeForm() {
  const [f, setF] = useState<IntakeFields>(EMPTY);
  const [adult, setAdult] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof IntakeFields, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!adult) return;
    setStatus("loading"); setErr("");
    try {
      const res = await fetch(TEOS_API + "/public/artist-intake", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(intakeBody(f, adult)),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErr(typeof d?.message === "string" ? d.message : "Your application could not be sent. Please try again, or email info@taradomemusik.com.");
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setErr("Your application could not be sent. Please try again, or email info@taradomemusik.com.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="card-surface p-6 font-body text-white/80">
        Thanks, {f.artistName.trim() || "artist"}. Your application is with our A&amp;R team. We review every submission and reply to {f.email} within two weeks.
      </div>
    );
  }

  const field = "w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-sm font-body text-white placeholder:text-white/20 focus:outline-none focus:border-ember-400/40 transition-colors";
  const label = "block font-body text-xs text-white/40 mb-1.5 tracking-wide uppercase";
  return (
    <form onSubmit={submit} method="post" action="#" className="space-y-5">
      {FIELDS.map((x) => (
        <div key={x.key}>
          <label className={label} htmlFor={"in-" + x.key}>{x.label}{x.required ? " *" : ""}</label>
          <input id={"in-" + x.key} type={x.type} required={x.required} maxLength={x.type === "url" ? 500 : 200} placeholder={x.placeholder}
            value={f[x.key]} onChange={(e) => set(x.key, e.target.value)} className={field} />
        </div>
      ))}
      <div>
        <label className={label} htmlFor="in-bio">Tell us about yourself</label>
        <textarea id="in-bio" rows={4} maxLength={3000} value={f.bio} onChange={(e) => set("bio", e.target.value)} className={field + " resize-none"} />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="in-website">Leave this empty</label>
        <input id="in-website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} />
      </div>
      <label className="flex items-start gap-3 font-body text-sm text-white/60 cursor-pointer">
        <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-1" />
        <span>I am 18 or over. (Under 18? Ask a parent or guardian to email info@taradomemusik.com.)</span>
      </label>
      <p className="font-body text-[11px] text-white/30">
        We use these details only to review your music and reply to you. See our <a href="/privacy/" className="underline">privacy notice</a>.
      </p>
      {status === "error" ? <p className="font-body text-xs" style={{ color: "#f87171" }}>{err}</p> : null}
      <button type="submit" disabled={status === "loading" || !adult} className="w-full bg-ember-400 text-white py-3.5 rounded-lg text-sm font-semibold font-body hover:bg-ember-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {status === "loading" ? "Sending…" : "Submit Application"}
      </button>
      <p className="font-body text-[11px] text-white/20 text-center">We review every submission. Response within 2 weeks.</p>
    </form>
  );
}
