// Site completion B1 (2026-12-02): TEOS is the only source of artists and releases; the build never publishes an
// empty roster. Node >= 22.18 runs lib/teos.ts directly. Run from Website/: npm test
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fetchRoster, fetchArtistOrFallback, spotlight, FALLBACK_ROSTER, SITE_KEY } from "../lib/teos.ts";

let urls = [];
let mode = "ok";
let real;
const profile = (slug, name, releases) => ({ slug, stage_name: name, tagline: name + " tagline", primary_genre: "Afrobeats",
  secondary_genres: ["Afro-fusion"], short_bio: name + " bio", primary_color: "#123456", banner_image_key: "https://x/" + slug + ".jpg", releases });
beforeEach(() => {
  urls = []; mode = "ok"; real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url); urls.push(u);
    if (mode === "throw") throw new Error("network down");
    const res = (b, status = 200) => ({ ok: status < 400, status, json: async () => b });
    if (mode === "empty" && u.includes("/public/artists")) return res({ rows: [] });
    if (u.includes("/public/artists")) return res({ rows: [{ slug: "irhay" }, { slug: "zvheer" }] });
    if (u.includes("/public/artist/irhay?")) return res(profile("irhay", "IRhay", [
      { title: "Wings", asset_type: "single", release_date: "2023-02-09" }, { title: "Surface", asset_type: "single", release_date: "2024-04-03" }]));
    if (u.includes("/public/artist/zvheer?")) return res(profile("zvheer", "ZVheer", [{ title: "Bad", asset_type: "single", release_date: "2023-06-09" }]));
    return res({ rows: [] });
  };
});
afterEach(() => { globalThis.fetch = real; });

test("TEOS reachable: two artists, releases newest first with their artist, source teos", async () => {
  const r = await fetchRoster();
  assert.equal(r.source, "teos");
  assert.deepEqual(r.artists.map((a) => a.slug), ["irhay", "zvheer"]);
  assert.deepEqual(r.releases.map((x) => x.title + "/" + x.artistSlug), ["Surface/irhay", "Bad/zvheer", "Wings/irhay"]);
  assert.equal(r.artists[0].latestReleaseISO, "2024-04-03");
});
test("every TEOS request is scoped to the site", async () => {
  await fetchRoster();
  assert.ok(urls.length >= 3);
  for (const u of urls) assert.match(u, new RegExp("[?&]site=" + SITE_KEY.replace(".", "\\.")), u);
});
test("TEOS unreachable: the fallback roster, no releases, source fallback", async () => {
  mode = "throw";
  const r = await fetchRoster();
  assert.equal(r.source, "fallback");
  assert.deepEqual(r.artists.map((a) => a.slug), FALLBACK_ROSTER.map((a) => a.slug));
  assert.deepEqual(r.releases, []);
});
test("TEOS answers an empty list: still the fallback, never an empty roster", async () => {
  mode = "empty";
  const r = await fetchRoster();
  assert.equal(r.source, "fallback");
  assert.ok(r.artists.length > 0);
});
test("spotlight is the artist with the newest release", async () => {
  const r = await fetchRoster();
  assert.equal(spotlight(r.artists).slug, "irhay");
});
test("an artist page still builds from the fallback when TEOS is down", async () => {
  mode = "throw";
  const a = await fetchArtistOrFallback("irhay");
  assert.equal(a.name, "IRhay");
  assert.equal(a.releases.length, 0);
  assert.equal(await fetchArtistOrFallback("nobody"), null);
});

// Final review I3 (2026-12-02): a production build must never silently drop an artist or ship the fallback roster
// (Netlify then keeps the last good deploy); preview and local builds keep the fallback, with a warning.
import { assertRosterReleasable } from "../lib/teos.ts";
test("one artist failing is reported, not silently dropped", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    const res = (b, status = 200) => ({ ok: status < 400, status, json: async () => b });
    if (u.includes("/public/artists")) return res({ rows: [{ slug: "irhay" }, { slug: "zvheer" }] });
    if (u.includes("/public/artist/irhay?")) return res(profile("irhay", "IRhay", []));
    return res({}, 503);
  };
  try {
    const r = await fetchRoster();
    assert.deepEqual(r.missing, ["zvheer"]);
    assert.ok(r.artists.some((a) => a.slug === "zvheer"), "kept from the fallback roster");
  } finally { globalThis.fetch = realFetch; }
});
test("production refuses a fallback or partial roster; other contexts only warn", () => {
  const ok = { source: "teos", missing: [] };
  const warnings = [];
  const warn = (m) => warnings.push(m);
  assert.doesNotThrow(() => assertRosterReleasable(ok, { CONTEXT: "production" }, warn));
  assert.throws(() => assertRosterReleasable({ source: "fallback", missing: [] }, { CONTEXT: "production" }, warn), /fallback/);
  assert.throws(() => assertRosterReleasable({ source: "teos", missing: ["zvheer"] }, { CONTEXT: "production" }, warn), /zvheer/);
  assert.doesNotThrow(() => assertRosterReleasable({ source: "fallback", missing: [] }, { CONTEXT: "deploy-preview" }, warn));
  assert.doesNotThrow(() => assertRosterReleasable({ source: "fallback", missing: [] }, {}, warn));
  assert.equal(warnings.length, 2);
});
