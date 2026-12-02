// Site completion B3 (2026-12-02): home, releases, spotlight, join, about and footer read TEOS, not hardcoded lists;
// no invented tiers; the footer is the label's own; Terms has its own page. Run from Website/: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => readFileSync(join(ROOT, p), "utf8");

test("lib/data.ts no longer carries artist or release lists", () => {
  assert.doesNotMatch(src("lib/data.ts"), /export const ARTISTS\b/);
  assert.doesNotMatch(src("lib/data.ts"), /export const RELEASES\b/);
});
test("home, releases, spotlight and join read the TEOS roster", () => {
  for (const p of ["app/page.tsx", "app/releases/page.tsx", "app/spotlight/page.tsx", "app/join/page.tsx"]) {
    assert.match(src(p), /fetchRoster\(\)/, p);
    assert.doesNotMatch(src(p), /\bARTISTS\b|\bRELEASES\b/, p);
  }
});
test("home stats are counted, not typed", () => {
  const s = src("app/page.tsx");
  assert.doesNotMatch(s, /val: "2", label: "Artists on Roster"/);
  assert.doesNotMatch(s, /val: "4", label: "Releases Out Now"/);
  assert.match(s, /artists\.length/);
  assert.match(s, /releases\.length/);
});
test("no hard-coded spotlight month and no hard-coded ticker titles", () => {
  for (const p of ["app/page.tsx", "app/spotlight/page.tsx"]) assert.doesNotMatch(src(p), /April 2026/, p);
  assert.doesNotMatch(src("app/page.tsx"), /Easy On Me — IRhay/);
});
test("/join invents no tiers or prices and points to each artist's membership", () => {
  const s = src("app/join/page.tsx");
  for (const bad of ["Silver", "$4/mo", "$12/mo"]) assert.ok(!s.includes(bad), bad);
  assert.match(s, /#membership/);
  assert.match(s, /<FanListForm/);
});
test("one footer for every page, with the label's own social link and a real Terms link", () => {
  const f = src("components/Footer.tsx");
  assert.match(src("app/layout.tsx"), /<Footer \/>/);
  assert.doesNotMatch(src("app/page.tsx"), /function Footer\(/);
  assert.match(f, /instagram\.com\/taradomemusik_/);
  for (const bad of ["@irhayofficial", "irhayofficial", "6xS2lgAe7MInvSPrs97rGP"]) assert.ok(!f.includes(bad), bad);
  assert.match(f, /href="\/terms\/"/);
});
test("About no longer names OneRPM as the distributor", () => {
  assert.doesNotMatch(src("app/about/page.tsx"), /OneRPM|ONErpm/i);
});
test("artist tabs open the tab named in the address (#membership from /join)", () => {
  assert.match(src("components/ArtistTabs.tsx"), /location\.hash/);
});
