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
  assert.match(page, /<FanListForm artists=\{artists\.map/);
  assert.match(page, /id="join-free"/);
});

test("/join (2026-12-02): no tier cards to press; each artist links to its own membership tab", () => {
  assert.doesNotMatch(page, /disabled/);
  assert.match(page, /href=\{`\/artists\/\$\{a\.slug\}\/#membership`\}/);
});
