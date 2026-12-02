// Live check 2026-12-02: every release player opened Spotify's "Page not found". TEOS labels each release
// asset_type "single" but stores the ALBUM id (open.spotify.com/album/<id>), and the site chose the embed kind
// from asset_type alone, so it built embed/track/<album id>. The kind now comes from the Spotify link itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spotifyEmbedType } from "../lib/teos.ts";

test("a 'single' whose Spotify link is an album embeds as album (the live bug)", () => {
  assert.equal(spotifyEmbedType({ asset_type: "single", spotify_id: "1cLm6gyFxuD4GadSBLv5gN",
    links: [{ platform: "spotify", url: "https://open.spotify.com/album/1cLm6gyFxuD4GadSBLv5gN" }] }), "album");
});
test("a Spotify track link embeds as track, even when typed EP", () => {
  assert.equal(spotifyEmbedType({ asset_type: "EP", spotify_id: "0MX7Hb9GscC5R6FUA3vjAb",
    links: [{ platform: "spotify", url: "https://open.spotify.com/track/0MX7Hb9GscC5R6FUA3vjAb?si=x" }] }), "track");
});
test("the link whose id matches spotify_id wins over another Spotify link", () => {
  assert.equal(spotifyEmbedType({ asset_type: "single", spotify_id: "AAA",
    links: [{ platform: "spotify", url: "https://open.spotify.com/track/BBB" }, { platform: "spotify", url: "https://open.spotify.com/intl-fr/album/AAA" }] }), "album");
});
test("links as a plain map are read too", () => {
  assert.equal(spotifyEmbedType({ asset_type: "single", spotify_id: "AAA", links: { spotify: "https://open.spotify.com/album/AAA" } }), "album");
});
test("no Spotify link: falls back to the release type", () => {
  assert.equal(spotifyEmbedType({ asset_type: "Album", spotify_id: "AAA", links: [] }), "album");
  assert.equal(spotifyEmbedType({ asset_type: "EP", spotify_id: "AAA" }), "album");
  assert.equal(spotifyEmbedType({ asset_type: "single", spotify_id: "AAA" }), "track");
  assert.equal(spotifyEmbedType({ spotify_id: "AAA" }), "track");
});
test("a non-Spotify link with /album/ in it is ignored", () => {
  assert.equal(spotifyEmbedType({ asset_type: "single", spotify_id: "AAA", links: [{ platform: "apple", url: "https://music.apple.com/us/album/x/123" }] }), "track");
});
