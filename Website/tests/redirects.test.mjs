// Site completion B2 (2026-12-02): one artist page per artist at /artists/<slug>/, old addresses 301 there, /films
// goes to taradomefilms.com, and the roster pages 24 artists at a time. Run from Website/: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { redirectLines, writeRedirects, pageSlices, PER_PAGE } from "../scripts/write-redirects.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test("each artist slug gets 301s from /<slug> and /<slug>/ to /artists/<slug>/", () => {
  const lines = redirectLines(["irhay", "zvheer"]);
  for (const s of ["irhay", "zvheer"]) {
    assert.ok(lines.includes(`/${s} /artists/${s}/ 301`), s);
    assert.ok(lines.includes(`/${s}/ /artists/${s}/ 301`), s);
  }
});
test("/films and everything under it go to taradomefilms.com", () => {
  const lines = redirectLines([]);
  assert.ok(lines.includes("/films https://taradomefilms.com 301"));
  assert.ok(lines.includes("/films/* https://taradomefilms.com 301"));
});
test("a slug that is a site route or not a plain slug is never redirected", () => {
  const lines = redirectLines(["about", "artists", "../x", "Bad Slug", "irhay"]);
  assert.equal(lines.filter((l) => l.includes("/artists/") && !l.includes("irhay")).length, 0);
});
test("writeRedirects writes the file the build ships", () => {
  const dir = mkdtempSync(join(tmpdir(), "redir-"));
  const out = join(dir, "_redirects");
  writeRedirects(["irhay"], out);
  assert.match(readFileSync(out, "utf8"), /^\/irhay \/artists\/irhay\/ 301$/m);
});
test("the old films page file is gone (a real file would beat the redirect on Netlify)", () => {
  assert.equal(existsSync(join(ROOT, "public", "films", "index.html")), false);
});
test("the roster pages 24 at a time: 30 artists -> page 1 (24) and page 2 (6)", () => {
  assert.equal(PER_PAGE, 24);
  const pages = pageSlices(Array.from({ length: 30 }, (_, i) => i));
  assert.deepEqual(pages.map((p) => p.length), [24, 6]);
  assert.deepEqual(pageSlices([]).length, 1, "an empty roster still renders page 1");
});
test("one artist page route; the hardcoded pages and the top-level route are gone", () => {
  assert.ok(existsSync(join(ROOT, "app", "artists", "[slug]", "page.tsx")));
  for (const p of ["app/[artist]/page.tsx", "app/artists/irhay/page.tsx", "app/artists/zvheer/page.tsx"]) {
    assert.equal(existsSync(join(ROOT, p)), false, p);
  }
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  assert.match(pkg.scripts.prebuild || "", /write-redirects\.mjs/);
});
test("artist pages offer the artist sign-in link", () => {
  const src = readFileSync(join(ROOT, "app", "artists", "[slug]", "page.tsx"), "utf8");
  assert.match(src, /href="\/artist-login\/"/);
});
