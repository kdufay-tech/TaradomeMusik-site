# /studio demo uploads — implementation plan

Spec: `docs/superpowers/specs/2026-12-02-studio-demo-uploads-design.md` (approved 2026-12-02).
Repos: TEOS `kdufay-tech/teos-production` (worktree `teos-site-integration`, branch `site-integration`) and this site.

## Global constraints
- Songs: `audio/mpeg, audio/mp3, audio/wav, audio/x-wav, audio/wave, audio/vnd.wave, audio/aac, audio/x-aac, audio/mp4,
  audio/x-m4a, audio/m4a`; ext `mp3 wav aac m4a`; ≤ 36700160 bytes (35 MB); ≤ 180 s; 1–3 per application.
- Videos: `video/mp4, video/quicktime`; ext `mp4 mov`; ≤ 209715200 bytes (200 MB); ≤ 180 s; 0–3 per application.
- Bucket `project-files` (private), paths `intake/<org_id>/<batch_uuid>/<uuid>.<ext>` only.
- Reservations: ≤ 6 per kind per batch, ≤ 30 per IP-hash per hour, ≤ 600 per org per day; batch usable 24 h.
- Definer functions: `security definer`, `set search_path to ''`, execute to `service_role` only; definer guard passes.
- Migration ritual: verify red → dry run (rolled back) → apply → verify live → recorded → md5 equal.

## Review focus
1. A path outside `intake/` or another batch can never be attached or deleted.
2. A submission with only videos, or with a song that never finished uploading, is refused (`no_song`).
3. Removing a file in the form before submitting keeps it off the prospect (only listed paths attach).
4. A rejected/archived prospect touched within 90 days keeps its files.
5. Old cached form (no batch) cannot create a song-less application.

### Task A1 — V635 database (TEOS)
Files: `migrations/V635__artist_intake_uploads.sql`, `scripts/verify/V635_artist_intake_uploads_verify.sql`.
- Table `artist_intake_uploads(id uuid pk, org_id uuid, batch_id uuid, kind text check (song|video), path text unique,
  file_name text, mime text, size_bytes bigint, ip_hash text, created_at timestamptz, claimed_at timestamptz,
  prospect_id uuid)`; RLS on, no policies; indexes (batch_id), (ip_hash, created_at), (org_id, created_at),
  (created_at) where claimed_at is null.
- `artist_intake_upload_reserve(p_site, p_batch uuid, p_kind, p_filename, p_mime, p_size bigint, p_ip) → jsonb`
  statuses `reserved{batch,path}` | `unknown_site` | `invalid` | `too_large` | `bad_type` | `too_many` | `rate_limited`
  | `expired`.
- `artist_intake_submit_files(<V631 params>, p_batch uuid, p_paths text[]) → jsonb` statuses: V631's plus `no_song`,
  `too_many_files`, `files_missing`; on `stored` adds `songs`, `videos`.
- `artist_intake_files_due(p_limit int) → jsonb [{kind:'reservation'|'prospect_file', id, path}]`;
  `artist_intake_files_done(p_reservations uuid[], p_files uuid[]) → int`.
- Verify script: functions exist with search_path '' and service_role-only execute; a full rolled-back scenario
  (reserve, fake storage object, submit, due/done) run inside the verify transaction.

### Task A2 — API (TEOS)
Files: `apps/api/src/modules/privacy/intake-uploads.ts` (+ `.test.ts`), `privacy.controller.ts`,
`apps/api/src/modules/amp/public.controller.ts` (purge step), `privacy.config` limits if separate.
- `POST /v1/public/artist-intake/upload` → reserve, then sign upload URL for the path; maps statuses to 400/429.
- `POST /v1/public/artist-intake` requires `batch` + `paths` (else 400 "Please add at least one song") and calls
  `artist_intake_submit_files`; email lists songs/videos count.
- `purgeIntakeUploads(secret)`: due → delete objects (only `project-files`, only `intake/` paths) → done.
Tests (node:test, fetch mocked): reserve mapping; sign path; submit without batch refused; status mapping;
purge refuses bad secret, skips non-intake paths, records only successful deletes.

### Task A3 — TEOS how-to
`apps/web/app/lib/manualContent.ts`: A&R entry — website applications arrive with 1–3 songs (and up to 3 videos),
play from the prospect card, 24 h / 90 day housekeeping.

### Task B1 — site validation + upload helpers
`Website/lib/intake.ts`: `DEMO_LIMITS`, `checkDemoFile({kind,name,type,size,durationSec}) → string|null`,
`intakeBody(f, adult, batch, paths)`. Tests in `tests/intake.test.mjs`.

### Task B2 — site form
`Website/components/IntakeForm.tsx`: Songs (required, ≤3) and Videos (≤3) pickers; duration read from media metadata;
per-file reserve → XHR PUT with progress; remove button; Submit disabled until ≥1 song uploaded and none uploading.
Static tests in `tests/intake.test.mjs`.

### Task C — release
Apply V635; deploy api (then web, brain-web for the manual); merge site PR; live end-to-end: one real application with
a song + a video → prospect card shows both and plays → delete test prospect + files; bot honeypot unchanged.
