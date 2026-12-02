// Site completion B4 (2026-12-02): /studio posts to TEOS, Terms and Artist Login pages, nav entry. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { intakeBody } from "../lib/intake.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(ROOT, p), "utf8");
const form = { artistName: "Ada", email: "ada@x.test", phone: "+234 1", location: "Lagos", country: "Nigeria", genre: "Afrobeats",
  streaming: "https://open.spotify.com/artist/x", instagram: "https://instagram.com/x", bio: "Hi", website: "" };

test("intake body matches the TEOS route, site-scoped, no legal name", () => {
  const b = intakeBody(form, true);
  assert.deepEqual(Object.keys(b).sort(), ["adult", "artistName", "bio", "country", "email", "genre", "instagram", "location", "phone", "site", "streaming", "website"]);
  assert.equal(b.site, "taradomemusik.com");
  assert.equal(b.adult, true);
  assert.equal(intakeBody(form, false).adult, false);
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
