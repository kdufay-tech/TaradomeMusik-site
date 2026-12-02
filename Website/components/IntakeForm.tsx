"use client";

import { useRef, useState } from "react";
import { TEOS_API } from "../lib/optin";
import {
  intakeBody, checkDemoFile, canSubmitDemos, demoTypeOf, DEMO_LIMITS, INTAKE_SITE, type IntakeFields, type DemoKind,
} from "../lib/intake";

/* Artist intake (site completion B4, 2026-12-02). It used to POST to /api/artist-intake, which this static site does
 * not have, so every application was lost. It now posts JSON to TEOS /v1/public/artist-intake (V631): the application
 * lands in A&R prospects and the label's inbox is emailed. Applicants confirm they are 18 or over. "website" is a
 * honeypot for bots, hidden from people. method="post" keeps fields out of the URL even without JavaScript.
 * Demo uploads (V635, approved 2026-12-02): 1-3 songs required, 0-3 videos. Each file is checked here (type, size,
 * 3 minutes read from its metadata), reserved with TEOS /public/artist-intake/upload, and PUT straight into private
 * storage with a progress bar. Several files can be picked or dropped at once (up to 3 of each): reservations run one at
 * a time so they share one batch, the uploads themselves run together. Submit stays off until at least one
 * song is in and nothing is still uploading; only the files still listed are attached. */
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

type Demo = {
  id: string; kind: DemoKind; name: string; size: number;
  state: "uploading" | "done" | "error"; progress: number; path?: string; error?: string;
};

// The file's length in seconds from its metadata, or null when the browser cannot read it (TEOS still caps the size).
function readDuration(file: File, kind: DemoKind): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement(kind === "song" ? "audio" : "video");
    const url = URL.createObjectURL(file);
    let settled = false;
    const finish = (v: number | null) => {
      if (settled) return;
      settled = true; URL.revokeObjectURL(url); el.removeAttribute("src"); resolve(v);
    };
    el.preload = "metadata";
    el.addEventListener("loadedmetadata", () => finish(Number.isFinite(el.duration) ? el.duration : null));
    el.addEventListener("error", () => finish(null));
    setTimeout(() => finish(null), 8000);
    el.src = url;
  });
}

// PUT the file to the one-time upload URL, reporting progress (0-100). Resolves true when storage accepted it.
function putFile(url: string, file: File, type: string, onProgress: (p: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.onabort = () => resolve(false);
    xhr.send(file);
  });
}

const fmtMB = (n: number) => (n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0) + " MB";

export default function IntakeForm() {
  const [f, setF] = useState<IntakeFields>(EMPTY);
  const [adult, setAdult] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof IntakeFields, v: string) => setF((x) => ({ ...x, [k]: v }));
  const [demos, setDemos] = useState<Demo[]>([]);
  const [dragging, setDragging] = useState<DemoKind | "">("");
  const demosRef = useRef<Demo[]>([]);
  const batchRef = useRef("");
  const queue = useRef<Promise<void>>(Promise.resolve());
  // The ref is the source of truth and changes at once (several files picked together must see each other's counts);
  // state follows it for rendering.
  const commit = (next: Demo[]) => { demosRef.current = next; setDemos(next); };
  const patch = (id: string, p: Partial<Demo>) => commit(demosRef.current.map((d) => (d.id === id ? { ...d, ...p } : d)));
  const addDemo = (d: Demo) => commit([...demosRef.current, d]);
  const removeDemo = (id: string) => commit(demosRef.current.filter((d) => d.id !== id));

  // Step 1, one at a time (queued): reserve the file with TEOS, so every file joins the same batch.
  async function reserve(id: string, kind: DemoKind, file: File): Promise<{ put_url: string; path: string; type: string } | null> {
    if (!demosRef.current.some((x) => x.id === id)) return null;   // removed before its turn
    const type = demoTypeOf({ name: file.name, type: file.type, size: file.size });
    try {
      const res = await fetch(TEOS_API + "/public/artist-intake/upload", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: INTAKE_SITE, batch: batchRef.current || undefined, kind, filename: file.name, mime: type, size: file.size }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || typeof d?.put_url !== "string") {
        patch(id, { state: "error", error: typeof d?.message === "string" ? d.message : "Upload failed. Remove it and try again." });
        return null;
      }
      batchRef.current = d.batch;
      return { put_url: d.put_url, path: d.path, type };
    } catch {
      patch(id, { state: "error", error: "Upload failed. Check your connection, remove it and try again." });
      return null;
    }
  }

  // Step 2, all together: send the bytes straight to storage with a progress bar.
  async function sendFile(id: string, file: File, r: { put_url: string; path: string; type: string }) {
    const ok = await putFile(r.put_url, file, r.type, (p) => patch(id, { progress: p }));
    // Removed while uploading: leave it out (the unsubmitted file is deleted by TEOS after 24 hours).
    if (!demosRef.current.some((x) => x.id === id)) return;
    patch(id, ok ? { state: "done", progress: 100, path: r.path } : { state: "error", error: "Upload failed. Remove it and try again." });
  }

  async function addFiles(kind: DemoKind, list: FileList | null) {
    for (const file of Array.from(list || [])) {
      const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const live = demosRef.current.filter((x) => x.kind === kind && x.state !== "error").length;
      if (live >= DEMO_LIMITS[kind].max) {
        addDemo({ id, kind, name: file.name, size: file.size, state: "error", progress: 0, error: "You can send up to 3 " + kind + "s." });
        continue;
      }
      const durationSec = await readDuration(file, kind);
      const problem = checkDemoFile(kind, { name: file.name, type: file.type, size: file.size, durationSec });
      if (problem) { addDemo({ id, kind, name: file.name, size: file.size, state: "error", progress: 0, error: problem }); continue; }
      addDemo({ id, kind, name: file.name, size: file.size, state: "uploading", progress: 0 });
      // Reservations one at a time (same batch); each upload starts as soon as its file is reserved, so several run together.
      queue.current = queue.current.then(() => reserve(id, kind, file)).then((r) => { if (r) void sendFile(id, file, r); });
    }
  }

  const ready = canSubmitDemos(demos);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!adult || !ready) return;
    setStatus("loading"); setErr("");
    const paths = demos.filter((d) => d.state === "done" && d.path).map((d) => d.path as string);
    try {
      const res = await fetch(TEOS_API + "/public/artist-intake", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(intakeBody(f, adult, batchRef.current, paths)),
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
      {(["song", "video"] as DemoKind[]).map((kind) => {
        const mine = demos.filter((d) => d.kind === kind);
        const full = mine.filter((d) => d.state !== "error").length >= DEMO_LIMITS[kind].max;
        return (
          <div key={kind}
            onDragOver={(e) => { e.preventDefault(); if (!full) setDragging(kind); }}
            onDragLeave={() => setDragging("")}
            onDrop={(e) => { e.preventDefault(); setDragging(""); if (!full) void addFiles(kind, e.dataTransfer.files); }}
            className={"rounded-lg transition-colors " + (dragging === kind ? "outline outline-1 outline-ember-400/60 bg-white/[0.02] p-2 -m-2" : "")}>
            <p className={label}>{kind === "song" ? "Songs (required) *" : "Videos (optional)"}</p>
            <p className="font-body text-[11px] text-white/30 mb-2">
              {kind === "song"
                ? "1 to 3 songs · MP3, WAV, AAC or M4A · up to 3 minutes and 35 MB each"
                : "Up to 3 videos · MP4 or MOV · up to 3 minutes and 200 MB each"}
            </p>
            {mine.length > 0 && (
              <ul className="space-y-2 mb-2">
                {mine.map((d) => (
                  <li key={d.id} className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 font-body text-xs text-white/70">
                    <div className="flex items-center gap-3">
                      <span className="flex-1 truncate">{d.name} <span className="text-white/30">· {fmtMB(d.size)}</span></span>
                      <span className={d.state === "error" ? "text-red-400" : d.state === "done" ? "text-emerald-400" : "text-white/40"}>
                        {d.state === "done" ? "Uploaded" : d.state === "uploading" ? d.progress + "%" : "Not sent"}
                      </span>
                      <button type="button" onClick={() => removeDemo(d.id)} aria-label={"Remove " + d.name}
                        className="text-white/40 hover:text-white text-sm leading-none">×</button>
                    </div>
                    {d.state === "uploading" && (
                      <div className="mt-2 h-1 rounded bg-white/[0.08] overflow-hidden">
                        <div className="h-full bg-ember-400 transition-all" style={{ width: d.progress + "%" }} />
                      </div>
                    )}
                    {d.error && <p className="mt-1 text-red-400">{d.error}</p>}
                  </li>
                ))}
              </ul>
            )}
            <label className={"inline-block cursor-pointer rounded-lg border border-white/[0.15] px-4 py-2 font-body text-xs text-white/70 hover:border-ember-400/40 " + (full ? "opacity-40 pointer-events-none" : "")}>
              {kind === "song" ? "+ Add songs (up to 3 at once)" : "+ Add videos (up to 3 at once)"}
              <input type="file" multiple className="sr-only" disabled={full}
                accept={kind === "song" ? ".mp3,.wav,.aac,.m4a,audio/mpeg,audio/wav,audio/aac,audio/mp4" : ".mp4,.mov,video/mp4,video/quicktime"}
                onChange={(e) => { void addFiles(kind, e.target.files); e.target.value = ""; }} />
            </label>
            <span className="ml-3 font-body text-[11px] text-white/30">or drop them here</span>
          </div>
        );
      })}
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
      {!ready && (
        <p className="font-body text-[11px] text-white/40">
          {demos.some((d) => d.state === "uploading") ? "Wait for your files to finish uploading." : "Add at least one song to send your application."}
        </p>
      )}
      <button type="submit" disabled={status === "loading" || !adult || !ready} className="w-full bg-ember-400 text-white py-3.5 rounded-lg text-sm font-semibold font-body hover:bg-ember-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {status === "loading" ? "Sending…" : "Submit Application"}
      </button>
      <p className="font-body text-[11px] text-white/20 text-center">We review every submission. Response within 2 weeks.</p>
    </form>
  );
}
