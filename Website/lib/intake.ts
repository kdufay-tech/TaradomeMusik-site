// The /studio artist intake body (site completion B4, 2026-12-02): exactly what TEOS POST /v1/public/artist-intake
// takes (V631, V635). No legal name: it is not needed to review a demo. Plain, erasable TypeScript: node --test runs it.
export type IntakeFields = {
  artistName: string; email: string; phone: string; location: string; country: string; genre: string;
  streaming: string; instagram: string; bio: string; website: string;
};

export const INTAKE_SITE = "taradomemusik.com";

export function intakeBody(f: IntakeFields, adult: boolean, batch: string, paths: string[]) {
  return {
    site: INTAKE_SITE,
    artistName: f.artistName, email: f.email, phone: f.phone, location: f.location, country: f.country,
    genre: f.genre, streaming: f.streaming, instagram: f.instagram, bio: f.bio,
    adult: adult === true,
    website: f.website, // honeypot: people never see or fill it
    batch, paths,       // V635 demo uploads: the upload batch and the paths to attach
  };
}

// /studio demo uploads (approved 2026-12-02): songs required (1-3), videos optional (0-3), 3 minutes each.
// The same caps are enforced by TEOS (V635: type and size); the length is checked here from the file's metadata.
const MB = 1024 * 1024;
export type DemoKind = "song" | "video";
export const DEMO_LIMITS: Record<DemoKind, { max: number; maxBytes: number; maxSeconds: number; exts: string[] }> = {
  song: { max: 3, maxBytes: 35 * MB, maxSeconds: 180, exts: ["mp3", "wav", "aac", "m4a"] },
  video: { max: 3, maxBytes: 200 * MB, maxSeconds: 180, exts: ["mp4", "mov"] },
};
const TYPES: Record<DemoKind, string[]> = {
  song: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave", "audio/aac", "audio/x-aac",
         "audio/mp4", "audio/x-m4a", "audio/m4a"],
  video: ["video/mp4", "video/quicktime"],
};
// What the browser should send as the file's type when it leaves it blank (common for .m4a and .mov).
const EXT_TYPE: Record<string, string> = {
  mp3: "audio/mpeg", wav: "audio/wav", aac: "audio/aac", m4a: "audio/mp4", mp4: "video/mp4", mov: "video/quicktime",
};

export type DemoFileInfo = { name: string; type: string; size: number; durationSec?: number | null };

const extOf = (name: string) => (/\.([A-Za-z0-9]{1,5})$/.exec(name || "")?.[1] || "").toLowerCase();

/** The content type to declare for a file: its own, or the one its extension implies. */
export function demoTypeOf(f: DemoFileInfo): string {
  return (f.type || EXT_TYPE[extOf(f.name)] || "").toLowerCase();
}

/** "song", "video" or null, from the file's extension. */
export function demoKindOf(f: DemoFileInfo): DemoKind | null {
  const e = extOf(f.name);
  if (DEMO_LIMITS.song.exts.includes(e)) return "song";
  if (DEMO_LIMITS.video.exts.includes(e)) return "video";
  return null;
}

/** null when the file can be sent as this kind; otherwise the message to show. */
export function checkDemoFile(kind: DemoKind, f: DemoFileInfo): string | null {
  const L = DEMO_LIMITS[kind];
  const typeMsg = kind === "song" ? "Songs must be MP3, WAV, AAC or M4A." : "Videos must be MP4 or MOV.";
  if (!L.exts.includes(extOf(f.name)) || !TYPES[kind].includes(demoTypeOf(f))) return typeMsg;
  if (!(f.size > 0)) return "That file is empty.";
  if (f.size > L.maxBytes) return kind === "song" ? "Songs can be up to 35 MB." : "Videos can be up to 200 MB.";
  const d = f.durationSec;
  if (typeof d === "number" && Number.isFinite(d) && d > L.maxSeconds + 0.5) {
    return (kind === "song" ? "Songs" : "Videos") + " can be up to 3 minutes long.";
  }
  return null;
}

export type DemoState = { kind: DemoKind; state: "uploading" | "done" | "error" };

/** Submit is allowed with 1-3 uploaded songs, at most 3 uploaded videos, and nothing still uploading. */
export function canSubmitDemos(list: DemoState[]): boolean {
  if (list.some((x) => x.state === "uploading")) return false;
  const done = list.filter((x) => x.state === "done");
  const songs = done.filter((x) => x.kind === "song").length;
  const videos = done.filter((x) => x.kind === "video").length;
  return songs >= 1 && songs <= DEMO_LIMITS.song.max && videos <= DEMO_LIMITS.video.max;
}
