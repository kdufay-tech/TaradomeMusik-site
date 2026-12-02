# TáraDomeMusik Site Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish taradomemusik.com: TEOS is the single source of artist content, every form lands in TEOS, artists get a sign-in doorway and an installable "TáraDomeMusik Artist" phone icon, and the 12 verified defects are fixed.

**Architecture:** Two repos. Part A changes TEOS (`kdufay-tech/teos-production`: NestJS API in `apps/api`, Next.js portal in `apps/web`, SQL in `migrations/`). Part B changes the static Next.js label site (`kdufay-tech/taradomemusik-site`, app in `Website/`). Part A ships and is verified live before Part B goes to production.

**Tech Stack:** NestJS + PostgREST `sb()` helper, Supabase Postgres (pg_cron, pg_net, Vault), Next.js 14 (portal: app router; site: `output: "export"`), Netlify, Railway, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-02-site-completion-design.md` (commit 92c9456, approved by Kiszo 2 Dec 2026).

## Global Constraints

- Brand spelling everywhere in copy: **TáraDomeMusik**, **TáraDome Entertainment Group**, **TáraDomeFilms**, **TáraTech**; artist spellings **IRhay**, **ZVheer**. Code keys stay lowercase ASCII.
- Legal entity on Terms: **TáraDomeMusik Limited (RC 1903598)**, notices address **#5/7 Ademola Street, Ikoyi, Lagos, Nigeria** (= `SITE.address`).
- TáraDomeMusik org id `4d81363b-f9d6-468c-9fdd-1c74d1d2d5ed`; site key `taradomemusik.com` (row in `public.contact_sites`) — code reads the org from `contact_sites`, never hard-codes it.
- Portal: `https://portal.taradomemusik.com` (Railway service `web`); staff Paladin `brain.taradome.com` (`brain-web`). Both build `apps/web` → deploy both.
- Every DB change is a migration file `migrations/V<next>__<name>.sql` + `scripts/verify/V<next>_<name>_verify.sql`, claimed in `docs/brain/WORKSTREAMS.md` first (head was V629 on 2 Dec; other sessions add migrations daily — take the next free number at execution, the pre-commit hook decides). Dry run (rolled back) before apply; read back after; applied SQL md5 = file md5.
- New SQL functions: `SECURITY DEFINER`, `set search_path = ''`, schema-qualified bodies, `revoke all … from public, anon, authenticated; grant execute … to service_role` (TEOS CLAUDE.md rule; guard `scripts/verify/security_definer_guard.sql` must stay green).
- TEOS git: other sessions use the main checkout (`teos-production-windows_1`, currently on someone else's branch). Work in a separate worktree, Windows shell only (Desktop Commander / PowerShell), never git from the cloud bridge. Stage by file name, never `git add -A`.
- TEOS deploy: `railway login`, `railway whoami`, then `node scripts\railway-deploy.mjs api|web|brain-web` from the repo root after the push lands; verify `https://api.taradomemusik.com/v1/health` names the commit; hard refresh (Ctrl+Shift+R) before judging.
- TEOS how-to library: any new/changed screen or route gets its entry in `apps/web/app/lib/manualContent.ts` in the same task.
- Site: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` gate and secret scan stay; `npm test` in `Website/` stays green; deploy preview checked before production.
- Scale: no endpoint or page loads unbounded rows; roster pages paginate (24 per page).

## Review Focus

1. **Another tenant's artists on the label site** — `/public/artists` and `/public/artist/:slug` are not org-scoped today (`listPublishedArtists` returns every org's published profiles). The site must only show TáraDomeMusik's artists. → Task A4 test `public artists are scoped to the site's org`.
2. **TEOS unreachable during a Netlify build** — build must succeed from the fallback roster, never publish an empty roster. → Task B1 test `fallback roster when TEOS fetch throws`.
3. **Event with no end time that started yesterday** — must not be listed or enrollable. → Task A2 tests.
4. **Artist signed in on the installed icon who is also staff / linked to two artists** — lands only on their own workspace(s), never another artist's. → Task A6 test.
5. **Intake spam / repeat submissions / a 15-year-old applying** — rate-limited, honeypot answered as success, under-18 refused with guidance. → Task A3 tests.

---

## Part A — TEOS (repo `teos-production`, Windows)

### Task A0: Worktree, workstream claim

**Files:** Modify `docs/brain/WORKSTREAMS.md` (new row)

- [ ] **Step 1:** Windows (PowerShell):
  ```powershell
  cd "C:\Users\kdufa\App Development\TEOS\teos-production-windows_1"
  git fetch origin
  git worktree add "C:\Users\kdufa\App Development\TEOS\teos-site-integration" -b site-integration origin/master
  cd "C:\Users\kdufa\App Development\TEOS\teos-site-integration"; pnpm install --frozen-lockfile
  ```
  Expected: worktree on branch `site-integration` at origin/master.
- [ ] **Step 2:** Add WORKSTREAMS row: workstream `site-integration`, owner "Claude (cloud, Desktop Commander)", started 2026-12-02, claimed migrations = next three free numbers (call them V_a, V_b, V_c below), files owned = every file named in Tasks A1–A6.
- [ ] **Step 3:** Commit `docs(workstreams): claim site-integration` (stage the one file).

### Task A1: Content clean-up (D5, D6)

**Files:** Create `migrations/V_a__site_content_cleanup.sql`, `scripts/verify/V_a_site_content_cleanup_verify.sql`, `migration-backups/2026-12-02-chat-test-messages.json`

- [ ] **Step 1: Back up** the rows to be deleted: `select row_to_json(m) from chat_messages m where channel_id = '2021495d-4b53-4d43-93c9-f6dd015e5502' and body in ('test 1','test 2','Test 3','test 4','24h check','24 hr test','final test','ok. got it','eku+age18@taradome.com') or body like 'Irhay, this is IT depaertment running a%'` → write JSON file. Expected 10 rows. Stop if the count differs; report.
- [ ] **Step 2: Write verify script** asserting: 0 rows matching the Step 1 predicate; merch names `Debut Album — Vinyl`, `IRhay Tour Tee 2026`, `Signature Snapback`, `Digital Wallpaper Pack` have `status='draft'`; giveaways `Win a Signed Vinyl`, `Gold Members: Studio Session Pass` have `status='draft'`; `ZVheer Welcome Pack` still `published`; `Win a T-shirt` still `open`; all those rows still exist (unpublish ≠ delete).
- [ ] **Step 3:** Run verify → FAIL (red).
- [ ] **Step 4: Write migration:** delete by the explicit ids from the backup (not by body text), update the six rows by id to `status='draft'`, `updated_at=now()`; org filter on every statement. Confirm `'draft'` is a value the staff merch/giveaway screens accept (`git grep -n '"draft"' apps/web/app/lib/*Merch* apps/web/app/lib/*Giveaway*`); if not, use the value they use for unpublished.
- [ ] **Step 5:** Dry run (begin; migration; verify; rollback) → green; apply; verify live → green; record in `schema_migrations`; md5 check.
- [ ] **Step 6:** Check `https://api.taradomemusik.com/v1/public/artist/irhay/merch` no longer lists the four items; IRhay chat history no longer shows the test messages.
- [ ] **Step 7:** Commit the three files.

### Task A2: Public events hide past events (D4)

**Files:** Modify `apps/api/src/modules/events/events.service.ts:118-133` (`listForSlug`), `enroll`; Test `apps/api/src/modules/events/events.public.test.ts` (new)

**Interfaces:** Produces `isUpcoming(e: { starts_at?: string|null; ends_at?: string|null }, now: number): boolean` exported from `events.service.ts`.

- [ ] **Step 1: Failing tests:** `isUpcoming({starts_at: yesterday, ends_at: null}, now) === false`; `isUpcoming({starts_at: tomorrow, ends_at: null}, now) === true`; `isUpcoming({starts_at: an hour ago, ends_at: in an hour}, now) === true`; `isUpcoming({starts_at: null, ends_at: null}, now) === true` (undated events stay); `enroll` on an event whose `isUpcoming` is false throws `BadRequestException("This event has ended")`.
- [ ] **Step 2:** Run `pnpm --filter api test -- events.public` → FAIL.
- [ ] **Step 3:** Implement: the end of an event is `ends_at ?? starts_at`; upcoming when that end is null or `> now`. `listForSlug` filters with it; `enroll` checks it after loading `ev`. Also push the filter into the PostgREST query (`&or=(ends_at.gt.<iso>,and(ends_at.is.null,starts_at.gt.<iso>),and(ends_at.is.null,starts_at.is.null))`) so past rows are not fetched.
- [ ] **Step 4:** Tests pass; full `pnpm --filter api test` green.
- [ ] **Step 5:** Paid checkout: find where `/public/checkout` loads an event (`git grep -n "artist_events" apps/api/src/modules/payments`) and apply the same `isUpcoming` refusal; add one test there.
- [ ] **Step 6:** Commit.

### Task A3: Public artist intake (D2)

**Files:** Create `migrations/V_b__artist_intake.sql`, `scripts/verify/V_b_artist_intake_verify.sql`; Modify `apps/api/src/modules/privacy/privacy.controller.ts` (new route next to `contact`, extend `limit()` bucket union with `"intake"`); Test `apps/api/src/modules/privacy/artist-intake.test.ts` (new)

**Interfaces:**
- SQL `public.artist_intake_submit(p_site text, p_name text, p_email text, p_phone text, p_location text, p_country text, p_genre text, p_streaming text, p_instagram text, p_bio text, p_ip text default null) returns jsonb` → `{status:'stored', id, org_id, notify_email}` | `{status:'invalid'}` | `{status:'rate_limited'}` | `{status:'unknown_site'}`.
- HTTP `POST /v1/public/artist-intake` body `{site, artistName, email, phone, location, country, genre, streaming, instagram, bio, adult: true, website}` → `200 {ok:true}`; 400 with a person-readable `message`; 429.

- [ ] **Step 1: Verify script (red first):** function exists with definer + `search_path=''` + service_role-only execute; column `anr_prospects.intake_ip_hash` exists with index `(intake_ip_hash, created_at)`; a call for `taradomemusik.com` stores a row with `org_id` from `contact_sites`, `stage='new'`, `source='Website intake'`, `streaming_links` / `social_links` as JSON objects `{"streaming": …}` / `{"instagram": …}`, `notes` = bio; 6th call from the same IP within an hour → `rate_limited`; 201st org call in a day → `rate_limited`; bad email / empty name / bio > 3000 chars / URL not http(s) → `invalid`; unknown site → `unknown_site`. Rolls back.
- [ ] **Step 2: Migration:** `alter table anr_prospects add column if not exists intake_ip_hash text` + index; the function modelled on `contact_message_submit` (same `privacy_ip_hash`, same limits: 5/IP/hour, 200/org/day). Dry run green → apply → verify live → md5.
- [ ] **Step 3: API failing tests:** honeypot `website` filled → `{ok:true}`, RPC not called; `adult !== true` → 400 "Applicants must be 18 or over. If you're under 18, ask a parent or guardian to email info@taradomemusik.com."; RPC `invalid` → 400 "Please check your name, email and links."; `rate_limited` → 429; `stored` → staff email sent to `notify_email`, subject `"Artist intake: " + artistName`, Reply-To = applicant, `{ok:true}`; email failure still `{ok:true}`.
- [ ] **Step 4:** Implement the route (copy the `contact` shape; reuse `one()` trimming; `limit(req, "intake")`).
- [ ] **Step 5:** `pnpm --filter api test` green; commit.

### Task A4: Org-scoped public artist feed + perks fix (D7, Review Focus 1)

**Files:** Modify `apps/api/src/modules/amp/amp.service.ts:604-645` (`getPublicArtist`, `listPublishedArtists`), `apps/api/src/modules/amp/public.controller.ts:49-61`, `apps/api/src/modules/perks/perks.service.ts:59-90` (`perksByTier` public path, `perksForSlug`, `perksForTier`); Test `apps/api/src/modules/amp/public-artists.scope.test.ts`, `apps/api/src/modules/perks/perks.public.test.ts` (new)

**Interfaces:** `GET /v1/public/artists?site=taradomemusik.com` and `GET /v1/public/artist/:slug?site=taradomemusik.com`. Without `site`, behaviour unchanged (back-compat for the portal's own `[artist]` pages). `siteOrg(site: string): Promise<string|null>` (reads `contact_sites`, cached 5 min) exported from `apps/api/src/common/site-org.ts` (new).

- [ ] **Step 1: Failing tests:** with `site` set, `listPublishedArtists` query includes `org_id=eq.<org>`; unknown site → `[]` / 404; `getPublicArtist(slug, site)` of a slug in another org → null. Perks: an artist with own active perks → public `byTier` contains only their rows (no `profile_id` null rows); an artist with none → org defaults; `perksForTier` (vault unlock) uses the same rule.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (one private helper `effectivePerks(orgId, profileId)` used by both public paths; staff `listPerks` unchanged). **Step 4:** Green.
- [ ] **Step 5:** Also add `site` scoping to the per-artist public routes the site calls (`/events`, `/perks`, `/merch`, `/giveaways`) through `profileBySlug(slug, site?)` in each service — one shared helper in `site-org.ts`: `publicProfile(slug, site?)`.
- [ ] **Step 6:** Commit.

### Task A5: Site rebuild trigger (D12)

**Files:** Create `migrations/V_c__site_rebuild_hook.sql`, `scripts/verify/V_c_site_rebuild_hook_verify.sql`

**Interfaces:** table `public.site_rebuilds(site text primary key, pending boolean not null default false, requested_at timestamptz, fired_at timestamptz, last_status int, last_error text)`, RLS on, no policies; trigger fn `public.site_rebuild_mark()`; job fn `public.site_rebuild_fire()`; Vault secret name `site_build_hook_taradomemusik`; pg_cron job `site-rebuild-taradomemusik` `*/10 * * * *`.

- [ ] **Step 1: Create the Netlify build hook** for the taradomemusik site (branch `main`, name "TEOS content changed") via the Netlify connector or dashboard (Site configuration → Build & deploy → Build hooks). Put the URL in Vault: `select vault.create_secret('<url>', 'site_build_hook_taradomemusik');` — never in the repo.
- [ ] **Step 2: Verify (red):** an insert/update/delete on `profiles` (public columns, org = TDM), `profile_assets`, `artist_events`, `tier_perks`, `tier_prices`, `merch_products`, `giveaways` sets `pending=true` for `taradomemusik.com`; a change in another org does not; `site_rebuild_fire()` with pending posts once via `net.http_post` and clears `pending`, sets `fired_at`; with nothing pending it does nothing; two changes in one window → one post.
- [ ] **Step 3: Migration** (definer, `search_path=''`, service_role only; trigger is `AFTER … FOR EACH STATEMENT` where the org can be read from transition tables, else row-level; org → site via `contact_sites`). Dry run → apply → verify live → md5.
- [ ] **Step 4:** Edit a test field in the portal on a throwaway draft row, wait ≤10 min, confirm a Netlify deploy "TEOS content changed" appears; revert.
- [ ] **Step 5:** Commit.

### Task A6: "TáraDomeMusik Artist" install profile (level 2)

**Files:** Create `apps/web/public/artist.webmanifest`, `apps/web/public/icons/tdm-artist-192.png`, `tdm-artist-512.png`, `tdm-artist-maskable-512.png`, `apps/web/app/artist/page.tsx`, `apps/web/app/artist/layout.tsx`; Modify `apps/web/app/login/page.tsx` (extract `goHome` to `apps/web/app/lib/postLogin.ts`), `apps/web/app/lib/manualContent.ts`; Test `apps/web/tests/artistEntry.test.mjs` (new)

**Interfaces:** `resolveArtistHome(me: {role?: string} | null, ws: {workspace?: {slug?: string}} | null): "/login?next=/artist" | "/workspace/<slug>" | "/dashboard" | MANAGER_HOME | VENDOR_HOME` in `postLogin.ts` (pure, testable).

- [ ] **Step 1: Failing tests:** signed out → `/login?next=/artist`; artist with workspace `irhay` → `/workspace/irhay`; artist with no workspace → `/dashboard` (which already shows "no workspace yet"); `artist_manager` → `MANAGER_HOME`; `vendor` → `VENDOR_HOME`; staff → `/dashboard`. Manifest test: `artist.webmanifest` parses, `id` `/artist`, `start_url` `/artist`, `scope` `/`, `name` `TáraDomeMusik Artist`, `short_name` `TDM Artist`, three icons exist on disk.
- [ ] **Step 2:** Run `pnpm --filter web test` → FAIL.
- [ ] **Step 3:** Implement: `artist/layout.tsx` sets `metadata.manifest = "/artist.webmanifest"`, `appleWebApp: { title: "TDM Artist" }`, apple-touch-icon `tdm-artist-192.png`; `artist/page.tsx` (client) calls `getMe()` + `ampMyWorkspace()` then `router.replace(resolveArtistHome(...))`; while resolving shows the TáraDomeMusik mark. Login page honours `next=/artist` after sign-in. Icons from `TaradomemusikNew.png` (project file) on `#0A0806`, maskable keeps the mark in the centre 80%. Workspace access stays enforced server-side by the existing `/amp/workspace/:slug` check — no client-only gate.
- [ ] **Step 4:** Add the how-to entry ("Install the TáraDomeMusik Artist app on your phone") to `manualContent.ts`.
- [ ] **Step 5:** `pnpm --filter web test`, `pnpm --filter web lint`, `pnpm --filter web build` green; commit.

### Task A7: Ship Part A

- [ ] **Step 1:** `pnpm --filter api test` and web build green on the branch; run `scripts\security\advisors-evidence.ps1` → 0 ERROR.
- [ ] **Step 2:** Merge `site-integration` into master (`git fetch; git rebase origin/master` first), push; update WORKSTREAMS row.
- [ ] **Step 3:** `railway login`; `railway whoami`; `node scripts\railway-deploy.mjs api`; then `web`; then `brain-web`. `curl.exe https://api.taradomemusik.com/v1/health` names the commit.
- [ ] **Step 4: Live checks** (Windows `curl.exe`): `/v1/public/artist/irhay/events?site=taradomemusik.com` → no row with start before now; `/v1/public/artist/irhay/perks?site=taradomemusik.com` → no duplicate titles; `/v1/public/artists?site=taradomemusik.com` → irhay, zvheer only; `POST /v1/public/artist-intake` with `website` filled → `{ok:true}` and no row; `https://portal.taradomemusik.com/artist.webmanifest` → 200.
- [ ] **Step 5: On-device:** iPhone Safari and Android Chrome: open `https://portal.taradomemusik.com/artist`, install, open icon, sign in as an artist test login → lands on own workspace; icon/name "TDM Artist". Hard refresh first.

---

## Part B — Label site (repo `taradomemusik-site`, branch `site-completion`)

### Task B1: TEOS as the only artist source + fallback

**Files:** Modify `Website/lib/teos.ts` (add `site` param, `fetchRoster()`), `Website/lib/data.ts` (remove `ARTISTS`, `RELEASES`; add `FALLBACK_ROSTER`); Create `Website/lib/roster.ts`; Test `Website/tests/roster.test.mjs`

**Interfaces:**
- `SITE_KEY = "taradomemusik.com"`; every TEOS public URL in `teos.ts` appends `?site=taradomemusik.com`.
- `type RosterArtist = { slug: string; name: string; tagline: string; subGenre: string; heroImage: string; brandColor: string; shortBio: string; latestReleaseISO: string }`
- `fetchRoster(): Promise<{ artists: RosterArtist[]; releases: (PublicRelease & { artistName: string; artistSlug: string })[]; source: "teos" | "fallback" }>` in `roster.ts` — fetches slugs then each artist (sequential, already the pattern), sorts releases newest first.
- `spotlight(r): RosterArtist` = artist with the newest `latestReleaseISO`.
- `FALLBACK_ROSTER: RosterArtist[]` (IRhay, ZVheer with `/images/*-hero.jpg`, no releases).

- [ ] **Step 1: Failing tests** (`node --test`, with `globalThis.fetch` stubbed): TEOS OK → `source:"teos"`, 2 artists, releases sorted desc by `dateISO`; fetch throws → `source:"fallback"`, artists = FALLBACK_ROSTER, releases `[]`; `/public/artists` returns `[]` → fallback (never an empty roster); every requested URL contains `site=taradomemusik.com`; `lib/data.ts` source contains no `ARTISTS` or `RELEASES` export.
- [ ] **Step 2:** `cd Website; npm test` → FAIL. **Step 3:** Implement. **Step 4:** Green. **Step 5:** Commit.

### Task B2: One artist page at `/artists/[slug]`, redirects, pagination

**Files:** Move `Website/app/[artist]/page.tsx` → `Website/app/artists/[slug]/page.tsx`; Delete `Website/app/artists/irhay/`, `Website/app/artists/zvheer/`, `Website/public/films/index.html`; Rewrite `Website/app/artists/page.tsx`; Create `Website/app/artists/page/[n]/page.tsx`, `Website/scripts/write-redirects.mjs`; Modify `Website/package.json` (`prebuild`), `Website/lib/teos.ts` `RESERVED_SLUGS`; Test `Website/tests/redirects.test.mjs`

**Interfaces:** `writeRedirects(slugs: string[], outFile: string): void` writes `Website/public/_redirects`.

- [ ] **Step 1: Failing tests:** `_redirects` contains `/irhay/ /artists/irhay/ 301`, `/irhay /artists/irhay/ 301` for each slug, plus `/films /` → `https://taradomefilms.com 301` and `/films/* https://taradomefilms.com 301`; `public/films/index.html` does not exist; roster pagination: 30 artists → pages `/artists/` (1–24) and `/artists/page/2/` (25–30).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. `generateStaticParams` uses `fetchRoster()` slugs (fallback slugs when TEOS is down, so the build never fails on empty params). Artist page adds, under the hero CTA, `Are you {name}? <a href="/artist-login/">Sign in</a>` in small text. `prebuild` = `node scripts/write-redirects.mjs`. **Step 4:** Green; local build with TEOS reachable (Windows) produces `out/artists/irhay/index.html` and `out/_redirects`.
- [ ] **Step 5:** Commit.

### Task B3: Home, releases, spotlight, join, footer from TEOS (D1, D8, D9, D10)

**Files:** Modify `Website/app/page.tsx`, `Website/app/releases/page.tsx`, `Website/app/spotlight/page.tsx`, `Website/app/join/page.tsx`, `Website/app/about/page.tsx`; Create `Website/components/Footer.tsx` (moved out of `page.tsx`, rendered in `layout.tsx` so every page has it); Test `Website/tests/content.test.mjs`

- [ ] **Step 1: Failing tests** (render-free: import page modules' pure helpers or grep built `out/`): home stats = founded 2021, artists = roster length, releases = releases length, HQ Lagos; ticker items = 4 newest release titles from TEOS; spotlight label has no hard-coded month; `/join` contains no `$4/mo`, `$12/mo`, `Silver`; footer social links are only `https://www.instagram.com/taradomemusik_/`; "Terms of Use" links `/terms/`; About text no longer names "OneRPM".
- [ ] **Step 2:** FAIL. **Step 3:** Implement. Spotlight label: `"Spotlight · " + artist.name`. `/join`: heading "Join the Movement.", one card per artist (name, hero, "See {name}'s membership" → `/artists/{slug}/#membership`), then the existing `FanListForm`. About distribution line: "distributed worldwide to Spotify, Apple Music, Boomplay, Audiomack and every major platform." **Step 4:** Green. **Step 5:** Commit.

### Task B4: Studio intake → TEOS; Terms page; Artist Login page

**Files:** Create `Website/components/IntakeForm.tsx`, `Website/app/terms/page.tsx`, `Website/app/artist-login/page.tsx`; Modify `Website/app/studio/page.tsx`, `Website/components/Nav.tsx` (add "Artist Login" → `/artist-login/`; remove "TáraDome ↗" mislabel: link label "TáraTech ↗"); Test `Website/tests/intake.test.mjs`

**Interfaces:** Consumes `POST {TEOS_API}/public/artist-intake` (Task A3 body).

- [ ] **Step 1: Failing tests:** IntakeForm builds the A3 body from fields (no `realName`), `site:"taradomemusik.com"`, `adult` true only when the "I am 18 or over" box is ticked; submit disabled until ticked; studio page has no `action="/api/artist-intake"`; `/artist-login` page links `https://portal.taradomemusik.com/artist`, has `robots noindex`, contains iPhone steps ("Safari", "Share", "Add to Home Screen") and Android steps ("Chrome", "Install app"), and `info@taradomemusik.com`; `/terms` names "TáraDomeMusik Limited (RC 1903598)" and `SITE.address`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (IntakeForm follows `ContactForm` pattern: JSON POST, honeypot, `method="post" action="#"`, success/error states). Terms content: use of site, fan accounts and memberships (billing via TEOS checkout, cancel anytime), community rules (no abuse; we may remove posts), IP (all music/artwork © the artist/label), liability limit, governing law (Nigeria for matters arising in Africa, State of Georgia USA elsewhere — the label's two-track default), contact `legal@taradomemusik.com`. **Step 4:** Green. **Step 5:** Commit.

### Task B5: Client-side guard for past events

**Files:** Modify `Website/components/EventsBoard.tsx`, `Website/lib/eventTime.ts` (add `isUpcoming`, same rule as A2); Test `Website/tests/eventTime.test.mjs` (extend)

- [ ] **Step 1:** Failing tests mirroring A2's four `isUpcoming` cases. **Step 2:** FAIL. **Step 3:** EventsBoard filters with `isUpcoming(e, Date.now())` after mount; the tab hides when none remain. **Step 4:** Green. **Step 5:** Commit.

### Task B6: Ship Part B

- [ ] **Step 1:** Windows (PowerShell), local checkout `C:\Users\kdufa\App Development\taradomemusik-site` (currently on branch `release-dates` — commit or stash that work first and ask Kiszo before touching it): `git fetch origin; git switch site-completion; cd Website; npm ci; npm test; npm run build` → green, `out/_redirects` present.
- [ ] **Step 2:** Push branch → Netlify deploy preview. Check on the preview (desktop + phone, hard refresh): every nav page; `/irhay/` → 301 `/artists/irhay/`; `/films/` → taradomefilms.com; studio form submits (real test entry, then delete the prospect row in TEOS); contact/fan forms; artist page tabs; no past events; no duplicate perks; Artist Login → portal `/artist`.
- [ ] **Step 3:** Merge to `main` → production deploy; repeat the checks on www.taradomemusik.com.
- [ ] **Step 4:** Update project docs (Claude project: overview/current-state; TEOS `docs/` site-integration note) and memory.

## Self-review notes
- Spec §5 D1–D12 → B2/B3 (D1, D8–D10), A3+B4 (D2), B2 (D3), A2+B5 (D4), A1 (D5, D6), A4 (D7), D11 = Kiszo data entry, A5+B1 (D12). §7.6 → A6. Org-scoping (Review Focus 1) added beyond the spec: found during recon (`listPublishedArtists` has no org filter).
