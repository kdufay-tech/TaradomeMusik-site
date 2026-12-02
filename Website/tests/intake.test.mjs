// Site completion B4 (2026-12-02): /studio posts to TEOS, Terms and Artist Login pages, nav entry. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { intakeBody, checkDemoFile, demoKindOf, DEMO_LIMITS, canSubmitDemos } from "../lib/intake.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(ROOT, p), "utf8");
const form = { artistName: "Ada", email: "ada@x.test", phone: "+234 1", location: "Lagos", country: "Nigeria", genre: "Afrobeats",
  streaming: "https://open.spotify.com/artist/x", instagram: "https://instagram.com/x", bio: "Hi", website: "" };

const B = "11111111-2222-4333-8444-555555555555";
test("intake body matches the TEOS route, site-scoped, no legal name, with the demo batch and paths", () => {
  const b = intakeBody(form, true, B, ["intake/a.mp3"]);
  assert.deepEqual(Object.keys(b).sort(), ["adult", "artistName", "batch", "bio", "country", "email", "genre", "instagram", "location", "paths", "phone", "site", "streaming", "website"]);
  assert.equal(b.site, "taradomemusik.com");
  assert.equal(b.adult, true);
  assert.equal(b.batch, B);
  assert.deepEqual(b.paths, ["intake/a.mp3"]);
  assert.equal(intakeBody(form, false, B, []).adult, false);
  assert.ok(!("realName" in b));
});
test("/studio no longer posts to a route the static site does not have", () => {
  const s = src("app/studio/page.tsx");
  assert.doesNotMatch(s, /\/api\/artist-intake/);
  assert.match(s, /<IntakeForm/);
  const f = src("components/IntakeForm.tsx");
  assert.match(f, /\/public\/artist-intake/);
  assert.match(f, /18 or over/);
  assert.match(f, /disabled=\{[^}]*!adult/);
});
test("/artist-login sends artists to the TEOS artist app, with install steps and help", () => {
  const s = src("app/artist-login/page.tsx");
  assert.match(s, /https:\/\/portal\.taradomemusik\.com\/artist/);
  assert.match(s, /index: false/);
  for (const w of ["Safari", "Share", "Add to Home Screen", "Chrome", "Install app", "info@taradomemusik.com"]) assert.ok(s.includes(w), w);
});
test("Terms page names the company and the notice address", () => {
  assert.ok(existsSync(join(ROOT, "app", "terms", "page.tsx")));
  const s = src("app/terms/page.tsx");
  assert.match(s, /TáraDomeMusik Limited \(RC 1903598\)/);
  assert.match(s, /SITE\.address/);
  assert.match(s, /legal@taradomemusik\.com/);
});
test("nav has Artist Login, and the parent link is labelled for TáraTech", () => {
  const s = src("components/Nav.tsx");
  assert.match(s, /href: "\/artist-login\/"/);
  assert.doesNotMatch(s, /TáraDome ↗/);
  assert.match(s, /TáraTech ↗/);
});

// /studio demo uploads (2026-12-02): the limits match TEOS V635 exactly; length is checked here (TEOS checks size/type).
const MB = 1024 * 1024;
const f = (name, type, size, durationSec = 120) => ({ name, type, size, durationSec });
test("demo limits are the approved ones", () => {
  assert.deepEqual(DEMO_LIMITS.song, { max: 3, maxBytes: 35 * MB, maxSeconds: 180, exts: ["mp3", "wav", "aac", "m4a"] });
  assert.deepEqual(DEMO_LIMITS.video, { max: 3, maxBytes: 200 * MB, maxSeconds: 180, exts: ["mp4", "mov"] });
});
test("song checks: type, extension, size and length", () => {
  assert.equal(checkDemoFile("song", f("a.mp3", "audio/mpeg", 5 * MB)), null);
  assert.equal(checkDemoFile("song", f("a.WAV", "audio/wav", 35 * MB, 180)), null);
  assert.equal(checkDemoFile("song", f("a.m4a", "audio/x-m4a", MB)), null);
  assert.match(checkDemoFile("song", f("a.mp4", "video/mp4", MB)), /MP3, WAV, AAC or M4A/);
  assert.match(checkDemoFile("song", f("a.exe", "audio/mpeg", MB)), /MP3, WAV, AAC or M4A/);
  assert.match(checkDemoFile("song", f("a.mp3", "audio/mpeg", 35 * MB + 1)), /35 MB/);
  assert.match(checkDemoFile("song", f("a.mp3", "audio/mpeg", MB, 181)), /3 minutes/);
  assert.match(checkDemoFile("song", f("a.mp3", "audio/mpeg", 0)), /empty/i);
});
test("video checks; an unreadable length is accepted on size alone", () => {
  assert.equal(checkDemoFile("video", f("c.mov", "video/quicktime", 150 * MB)), null);
  assert.equal(checkDemoFile("video", f("c.mp4", "video/mp4", MB, null)), null);
  assert.equal(checkDemoFile("video", f("c.mp4", "video/mp4", MB, NaN)), null);
  assert.match(checkDemoFile("video", f("c.mp4", "video/mp4", 200 * MB + 1)), /200 MB/);
  assert.match(checkDemoFile("video", f("c.avi", "video/x-msvideo", MB)), /MP4 or MOV/);
  assert.match(checkDemoFile("video", f("c.mp4", "video/mp4", MB, 200)), /3 minutes/);
});
test("a file with no type is judged by its extension (some browsers leave .m4a/.mov blank)", () => {
  assert.equal(demoKindOf(f("a.m4a", "", MB)), "song");
  assert.equal(demoKindOf(f("c.mov", "", MB)), "video");
  assert.equal(checkDemoFile("song", f("a.m4a", "", MB)), null);
});
test("submit needs at least one uploaded song, nothing still uploading, at most 3 of each", () => {
  const up = (kind, state = "done") => ({ kind, state });
  assert.equal(canSubmitDemos([]), false);
  assert.equal(canSubmitDemos([up("video")]), false);
  assert.equal(canSubmitDemos([up("song", "uploading")]), false);
  assert.equal(canSubmitDemos([up("song"), up("video", "uploading")]), false);
  assert.equal(canSubmitDemos([up("song"), up("song", "error")]), true);
  assert.equal(canSubmitDemos([up("song"), up("video")]), true);
  assert.equal(canSubmitDemos([up("song"), up("song"), up("song"), up("song")]), false);
});
test("the form uploads demos to TEOS, requires a song and keeps Submit off until they are in", () => {
  const s = src("components/IntakeForm.tsx");
  assert.match(s, /\/public\/artist-intake\/upload/);
  assert.match(s, /canSubmitDemos/);
  assert.match(s, /Songs \(required\)/);
  assert.match(s, /Videos \(optional\)/);
  assert.match(s, /"\.mp3,\.wav,\.aac,\.m4a,/);
  assert.match(s, /"\.mp4,\.mov,/);
  assert.match(s, /XMLHttpRequest/);
  assert.match(s, /loadedmetadata/);
});

// Batch upload (Kiszo 2026-12-02 "give the ability to batch upload up to 3 songs"): pick or drop several files at
// once; reservations stay one at a time (so they share one batch) but the uploads themselves run together.
test("several songs can be picked or dropped at once, and they upload together", () => {
  const s = src("components/IntakeForm.tsx");
  assert.match(s, /type="file" multiple/);
  assert.match(s, /up to 3 at once/);
  assert.match(s, /onDrop=/);
  assert.match(s, /onDragOver=/);
  // the reservation is queued; the PUT is not awaited inside the queue
  assert.match(s, /queue\.current = queue\.current\.then\(\(\) => reserve\(/);
  assert.doesNotMatch(s, /queue\.current\.then\(\(\) => uploadOne\(/);
});
