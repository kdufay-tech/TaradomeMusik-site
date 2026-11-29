// /join (the nav's JOIN button) was a static mock-up: no button did anything. 2026-11-29.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(ROOT, "app/join/page.tsx"), "utf8");

test("/join carries the real sign-up form (age question and news opt-in), for every artist", () => {
  assert.match(page, /import FanListForm from "@\/components\/FanListForm"/);
  assert.match(page, /<FanListForm artists=\{ARTISTS\.map/);
  assert.match(page, /id="join-free"/);
});

test("/join: Join Free goes to the form; the paid tiers cannot be pressed", () => {
  assert.match(page, /href="#join-free"/);
  assert.match(page, /disabled/);
  assert.match(page, /aria-disabled="true"/);
  assert.doesNotMatch(page, /<button className="w-full py-3[^>]*>\s*\{t\.price === "Free"/, "no dead Join Free button");
});
