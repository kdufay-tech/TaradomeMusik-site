// Brand rule (Kiszo, 2026-09-14 and 2026-11-22): every Tára name takes the accent and a capital D —
// TáraDomeMusik, TáraDomeFilms, TáraTech, TáraDome Entertainment Group. Run from Website/: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = (d) => readdirSync(join(ROOT, d)).flatMap((n) => {
  const p = join(d, n);
  return statSync(join(ROOT, p)).isDirectory() ? files(p) : /\.(tsx?|html)$/.test(n) ? [p] : [];
});
const scanned = [...files("app"), ...files("components"), ...files("lib")];  // public/films/index.html removed 2026-12-02 (/films -> taradomefilms.com)
// Wrong forms seen on the site: lowercase d, no accent, "Taradome" alone before Musik/Films/Tech, and the logo
// wordmark ("Táradome" on its own line, then a styled MUSIK).
const WRONG = /T[aá]radome(?=Musik|Films|<|\s*$)|Taradome ?Musik|TaradomeFilms|\bTaraTech\b|\bTaradome\b/;

test("no file on the fan site spells a Tára name the wrong way", () => {
  const bad = scanned.flatMap((p) => readFileSync(join(ROOT, p), "utf8").split("\n")
    .map((l, i) => (WRONG.test(l) ? `${p}:${i + 1}: ${l.trim().slice(0, 100)}` : null)).filter(Boolean));
  assert.deepEqual(bad, []);
});
test("the site name and tab title use TáraDomeMusik", () => {
  assert.match(readFileSync(join(ROOT, "lib/data.ts"), "utf8"), /name: "TáraDomeMusik"/);
  assert.match(readFileSync(join(ROOT, "app/layout.tsx"), "utf8"), /title: "TáraDomeMusik — African Artistry\. Global Legacy\."/);
});
