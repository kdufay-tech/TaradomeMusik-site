# /studio demo uploads — design (approved by Kiszo 2026-12-02 15:44 ET)

## Why
The March 2026 HTML site let applicants add up to 3 songs and 3 videos, but files were never sent anywhere (the
applicant had to attach them to an email by hand). The Next.js rebuild dropped the field. Kiszo: "videos and songs.
songs required". Demos must land in TEOS A&R with the application, not in an inbox.

## Decisions (owner)
- Songs **required**: 1 to 3. MP3, WAV, AAC, M4A. Each at most **3 minutes** and **35 MB** (a 3-minute WAV fits).
- Videos **optional**: 0 to 3. MP4, MOV. Each at most **3 minutes** and **200 MB**.
- Files go to private TEOS storage, are attached to the A&R prospect as kind `song` / `video`, play from the prospect
  card, and go to the vault on signing (existing convert flow).
- Housekeeping: uploads never submitted are deleted after **24 hours**; intake files of prospects at stage
  `rejected` or `archived` (untouched for **90 days**) are deleted.

## Approach
Reuse what exists: `anr_prospect_files` (kinds song/video, staff viewing, convert-to-vault), the private
`project-files` bucket (the A&R prospect bucket), signed one-time upload URLs, and the nightly pg_cron job
`fan-erasure-file-purge` (04:50 UTC) that already calls `POST /v1/public/fan-erasure-purge` with the cron secret.

Flow
1. Per file the form calls `POST /v1/public/artist-intake/upload` `{site, batch?, kind, filename, mime, size}`.
   TEOS (`artist_intake_upload_reserve`) checks site, kind, type, size, per-batch and per-IP limits, records a
   reservation in `artist_intake_uploads` and returns `{batch, path}`; the API signs a one-time upload URL for that
   path (`project-files`, prefix `intake/<org>/<batch>/`).
2. The browser PUTs the file straight to storage (progress bar).
3. Submit sends the form plus `batch` and the `paths` to keep. `artist_intake_submit_files` (one transaction) checks
   each path is in the batch, not claimed, present in `storage.objects` with an allowed type and a size within the
   cap, requires at least 1 song, at most 3 songs and 3 videos, then calls the unchanged `artist_intake_submit`
   (V631) and attaches the files to the new prospect, marking the reservations claimed.
4. The API refuses a submission without a batch ("Please add at least one song") — songs are required server-side.
5. Nightly, the purge endpoint gains a step: `artist_intake_files_due` lists expired reservations and 90-day
   rejected/archived intake files (only paths under `intake/`), the API deletes them through the Storage API, and
   `artist_intake_files_done` records it (reservation rows removed, prospect file rows soft-deleted).

## Limits and honesty
- Length (3 minutes) is checked in the browser from the file's metadata; TEOS cannot decode audio, so the size caps
  are the server-side bound. A file whose length the browser cannot read is accepted on size alone.
- Reservations: 6 per kind per batch (room for retries), 30 per IP per hour, 600 per org per day. Submission limits
  unchanged (5 per IP per hour, 200 per org per day).

## Out of scope
Transcoding, virus scanning (files are only ever streamed to staff through signed URLs), inline players beyond what
the prospect card already offers.
