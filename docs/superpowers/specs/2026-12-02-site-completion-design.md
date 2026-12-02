# TáraDomeMusik site completion — design

Date: 2 Dec 2026 · Status: DRAFT, awaiting Kiszo's approval · Repo: kdufay-tech/taradomemusik-site (head 3a5f736)

## 1. Intent and why

Kiszo wants the label site finished: everything on it works, it is tied into TEOS wherever TEOS already holds
the data, and artists have a way into their own TEOS workspace (including from a phone icon). Today the site
half-runs on hardcoded data (`Website/lib/data.ts`) and half on TEOS (`Website/lib/teos.ts`), so the two
disagree, and several forms silently lose what visitors send.

## 2. Goals

1. One set of artist pages, fed from TEOS, at `/artists/<slug>`; old addresses redirect.
2. Roster, releases, spotlight and stats come from TEOS, not `lib/data.ts`.
3. Every form on the site lands in TEOS (no form that fakes success or posts to a missing route).
4. An artist sign-in doorway (`/artist-login`) into `portal.taradomemusik.com/login`, plus phone-install
   instructions (Add to Home Screen) for the existing TEOS web app.
5. Fix the verified defects in §5.
6. The site rebuilds automatically when public artist content changes in TEOS.

## 3. Non-goals

- No sign-in, session or credential handling on taradomemusik.com (TEOS owns auth). Hence no new
  security doc pack for the site; the change touches no credentials.
- No artist dashboard rebuilt on the site.
- No store (App Store/Play) app in this scope.
- No new payment flows: the existing TEOS checkout (`/public/checkout`) is reused as-is.

## 4. Anti-goals (failure even if it "works")

- Any public page showing test data, staff/test chat or a personal email address.
- Selling or taking entries for things that do not exist or events that are over.
- Two places to edit the same artist fact.
- A TEOS outage taking the live site down (the live site must keep serving the last good build).

## 5. Verified defects (live site, TEOS public API and DB, 2 Dec 2026)

| # | Defect | Where the fix lives |
|---|--------|---------------------|
| D1 | Home/roster/spotlight link to hardcoded `/artists/irhay|zvheer`; the TEOS-fed hubs at `/irhay`, `/zvheer` are unlinked. Old ZVheer page says "first release coming" (TEOS has "Bad", 2023) and spells "Zvheer". | site |
| D2 | `/studio` intake posts to `/api/artist-intake`, which does not exist on the static site — every submission lost. | site + TEOS API |
| D3 | `/films` is a "coming soon" page whose Notify form fakes success; taradomefilms.com is live. | site |
| D4 | `/public/artist/:slug/events` returns past events (15 Sep, 28 Sep, 5 Oct) — still bookable. | TEOS API (+ site guard) |
| D5 | Public chat history shows test messages ("test 1–4", "24h check", "IT department… security test") and a message whose body is an email address. | TEOS data (delete, needs approval) |
| D6 | Merch "Debut Album — Vinyl", "IRhay Tour Tee 2026", "Signature Snapback", giveaways "Win a Signed Vinyl", "Studio Session Pass" — seeded 24 Jul 2026, published, open-ended. | TEOS data (decision needed) |
| D7 | Tier perks show twice: the API returns org-default perks (profile_id null) AND the artist's own perks. | TEOS API |
| D8 | `/join` shows Bronze free / Silver $4 / Gold $12; TEOS has no Silver and sells Bronze $4.99, Gold $9.99. | site |
| D9 | Stale content: "Artist of the Month · April 2026", "4 releases", ticker hardcoded, *Frequency* missing. | site (from TEOS) |
| D10 | "Terms of Use" links to /privacy; no Terms page. Label footer icons point to IRhay's YT/X/Spotify. | site |
| D11 | ZVheer TEOS profile: two `.crdownload` gallery files (broken images); Spotify/Apple links are placeholders. | TEOS data (artist/staff edit in portal) |
| D12 | Build fails if TEOS is unreachable (`generateStaticParams` returns nothing). Content only refreshes on manual rebuild. | site + Netlify build hook |

## 6. Approaches considered

- **A. Branded doorway into the TEOS portal — CHOSEN by Kiszo (2 Dec 2026).** Site links to the portal's
  existing login; TEOS keeps auth, roles and per-artist access (set at onboarding).
- B. Sign-in form on the site handing a session to TEOS — rejected: second auth surface, cookie lives on the
  API host, needs full security pack, cosmetic gain only.
- C. Artist dashboard rebuilt on the site — rejected: duplicates TEOS, breaks single source of truth.

Phone icon — Kiszo chose levels 1 AND 2 (2 Dec 2026):
- Level 1: install the existing TEOS web app via Add to Home Screen (manifest verified live, `display: standalone`).
- Level 2: an artist-branded install profile in TEOS — name "TáraDomeMusik Artist", TáraDomeMusik icon, opens
  straight to sign-in and then the signed-in artist's own workspace (§7.6).
- Level 3 (store app) out of scope.

## 7. Design

### 7.1 Data source
- `lib/teos.ts` becomes the only source for artists and releases. `lib/data.ts` keeps only label facts
  (SITE, ECOSYSTEM) and a minimal static fallback list used **only** if TEOS is unreachable at build.
- Roster order, featured artist ("spotlight") and stats derive from TEOS public data. Spotlight = the
  artist with the most recent release unless TEOS exposes a featured flag (builder's call; see §9).
- Build resilience: if `/public/artists` fails, build from the fallback list and log a warning, so the
  build still succeeds; Netlify keeps the previous deploy if the build fails for any other reason.

### 7.2 Pages and routes
- `/artists/[slug]` = the current `/[artist]` hub (moved). `/[artist]` route removed.
- Redirects (Netlify `_redirects`, 301): `/irhay/ → /artists/irhay/`, `/zvheer/ → /artists/zvheer/`,
  and a generic rule for future slugs is not possible in a static export, so each published slug gets a
  generated redirect line at build time.
- Hardcoded `app/artists/irhay` and `app/artists/zvheer` deleted.
- `/releases` lists all TEOS releases across the roster, newest first.
- `/spotlight` driven by §7.1.
- `/join` rebuilt: explains membership is per artist and links to each artist's Membership tab; the free
  fan-list form stays. No invented tiers or prices.
- `/films`: replaced by a 301 to https://taradomefilms.com (ecosystem bar links there directly).
- New `/terms` page (Terms of Use, TáraDomeMusik Limited, same notice address); footer link fixed.
- New `/artist-login`: what artists get, "Sign in to your workspace" → `https://portal.taradomemusik.com/login`,
  forgot-password/help (info@taradomemusik.com), and Add-to-Home-Screen steps for iPhone (Safari → Share →
  Add to Home Screen) and Android (Chrome → ⋮ → Install app). Linked from nav ("Artist Login"), footer and
  a small "Are you <artist>? Sign in" line on each artist page. `noindex`.
- Footer socials: label accounts only (instagram.com/taradomemusik_); artist accounts stay on artist pages.

### 7.3 Forms → TEOS
- Contact, fan list, community join, unlock, giveaways, events, checkout: already post to TEOS — unchanged.
- `/studio` intake → new TEOS endpoint `POST /v1/public/artist-intake` creating an `anr_prospects` row
  (source `website`, stage first stage, name/email/phone/location/country/genre/streaming_links/social_links/notes),
  honeypot + rate limit like `/public/contact`, email notification to info@. Site form shows real success/error.
  The legal-name field is dropped (not needed at intake; data minimisation).

### 7.4 TEOS API changes (teos-production repo, Windows)
1. Events: public list returns only `starts_at >= now()` (or `ends_at >= now()` when set), status published.
   Site also hides past events client-side as a guard.
2. Perks: if an artist has any active perks of their own, return those only; otherwise return org defaults.
3. New `POST /public/artist-intake` (§7.3).
4. Build hook: when a published artist's public data, releases, perks, merch, events or giveaways change,
   call the Netlify build hook (debounced, e.g. once per 10 minutes). Hook URL stored as a Railway env var.
Each change ships with its migration/test, is committed, and goes out via `node scripts\railway-deploy.mjs api`.

### 7.6 Artist app icon (level 2, TEOS web repo)
- Second web-app manifest served at e.g. `/artist.webmanifest` on portal.taradomemusik.com: name
  "TáraDomeMusik Artist", short_name "TDM Artist", TáraDomeMusik icons (192/512/maskable), `start_url`
  `/artist` (or the portal's existing artist-workspace route), `scope` covering the artist routes, own `id`
  so it installs separately from the staff "TEOS" icon.
- `/artist` entry route: not signed in → login, then back; signed in → the artist's own workspace;
  staff accounts → normal TEOS home. Artists never land on the TEOS splash.
- The artist login/workspace pages link the artist manifest instead of the staff one.
- `/artist-login` on the label site sends artists to `https://portal.taradomemusik.com/artist` and its
  install steps point there, so the installed icon is the artist one.
- Ships in both `web` and `brain-web` builds; on-device install test on a real iPhone and Android phone
  before it is called done.

### 7.5 TEOS data clean-up (decided by Kiszo, 2 Dec 2026)
- D5 — APPROVED: permanently delete from `chat_messages` the IRhay-channel test messages "test 1", "test 2",
  "Test 3", "test 4", "24h check", "24 hr test", "final test", "Irhay, this is IT depaertment running a…",
  "ok. got it", and the message whose body is `eku+age18@taradome.com`. Real fan messages (27 Jul, 1 Aug) stay.
  Rows are exported to a backup before deletion; the delete is written as a data-migration file in the
  TEOS repo and committed.
- D6 — APPROVED as suggested: UNPUBLISH (not delete; demo data stays in TEOS) merch "Debut Album — Vinyl",
  "IRhay Tour Tee 2026", "Signature Snapback", "Digital Wallpaper Pack" and giveaways "Win a Signed Vinyl",
  "Gold Members: Studio Session Pass". KEEP "ZVheer Welcome Pack" and "Win a T-shirt". Also a data-migration
  file in the TEOS repo.
- D11: replace ZVheer's broken gallery files and placeholder DSP links in the portal.

## 8. Testing and release
- Existing `node --test` suite stays green; add tests for: fallback roster when TEOS is down, redirect file
  generation, past-event filtering, no `lib/data.ts` artist/release arrays remaining.
- Local build with TEOS reachable (Windows) → Netlify deploy preview → check every page and form on the
  preview, phone included → production deploy → hard refresh (Ctrl+Shift+R) before judging.
- Install the portal icon on a real iPhone and Android phone and confirm it opens and signs in.
- Commit and push every change; update the project docs (overview, current-state map) afterwards.

## 8a. Answers settled after the builder check (2 Dec 2026)

- **TEOS side is built by us, against the real repo** (Claude's call). The teos-production repo lives only on
  Kiszo's Windows machine (`C:\Users\kdufa\App Development\TEOS\teos-production-windows_1`); the plan step
  requests device folder access to it and writes TEOS tasks against real file paths. Commits are made from
  Windows (never the cloud bridge). Order: TEOS API + portal changes ship first; the site's intake form
  and `/artist` links go live only after the API/portal deploy is verified.
- **Which build:** `web` serves portal.taradomemusik.com (artists' install target); `brain-web` serves
  brain.taradome.com (staff). The artist manifest is required on `web`; both still deploy because they
  share apps/web (standing rule).
- **Who is an artist:** `profile_members` links a user (`user_id`) to an artist profile (`profile_id`) with
  `team_role` ('artist', 'manager', 'producer', …) and `status`. `/artist` resolves the signed-in user's
  active `profile_members` rows: exactly one → that profile's workspace; more than one → a picker of only
  their own profiles; none → normal TEOS home (staff) or "no workspace yet, contact the label". A user who is
  both staff and artist gets the picker with "TEOS home" as an extra choice. Never show a profile the user is
  not a member of (server-side check, not just UI). Exact existing workspace route read from the repo at plan time.
- **Intake tenancy:** `anr_prospects` is org-scoped; all 45 rows are org `4d81363b-f9d6-468c-9fdd-1c74d1d2d5ed`
  (TáraDomeMusik). Public intake writes with that org (from config, not hard-coded), `stage='new'`,
  `source='Website intake'`. Columns email, phone, country, location, genre, streaming_links, social_links,
  demo_links, notes already exist — no migration needed for the row itself.
- **Change detection for rebuilds:** the content tables (artist_events, tier_perks, merch_products,
  giveaways) have RLS on with no policies, so writes come through the API (service role) — but to catch
  every path (API, SQL, future workers) use a DB-side design: triggers mark a one-row "site_rebuild_pending"
  flag; a pg_cron job every 10 minutes calls the Netlify build hook via pg_net when the flag is set, then
  clears it. Hook URL stored in Supabase Vault (same pattern as `teos_cron_secret`). Migration file committed.
- **Default for unanswered D5/D6 at release:** hidden (unpublished), per the anti-goals.
- **D9 stats:** Founded, Artists on roster (count of published artists), Releases out now (count of public
  releases), HQ Lagos — counts computed from TEOS at build time. *Frequency* is not in TEOS's public release
  data for IRhay; it must be added in the portal (data entry) before it can appear.
- **/films 301:** delete `Website/public/films/index.html` (a real file beats a redirect on Netlify) and add
  `Website/public/_redirects` (no netlify.toml/_redirects exists today).

## 9. Left to the builder
- Spotlight rule if no featured flag exists (default: most recent release).
- Exact fallback roster contents (slug, name, hero image already in /public/images).
- Visual styling of `/artist-login` and `/terms` (follow existing glass-tile style).

## 10. Open items (Kiszo)
- None blocking. Data entry Kiszo/staff do in the portal: add *Frequency* to IRhay's public releases; fix
  ZVheer's two broken gallery files and placeholder Spotify/Apple links (D11).
