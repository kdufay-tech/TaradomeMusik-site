// The /studio artist intake body (site completion B4, 2026-12-02): exactly what TEOS POST /v1/public/artist-intake
// takes (V631). No legal name: it is not needed to review a demo. Plain, erasable TypeScript: node --test runs it.
export type IntakeFields = {
  artistName: string; email: string; phone: string; location: string; country: string; genre: string;
  streaming: string; instagram: string; bio: string; website: string;
};

export const INTAKE_SITE = "taradomemusik.com";

export function intakeBody(f: IntakeFields, adult: boolean) {
  return {
    site: INTAKE_SITE,
    artistName: f.artistName, email: f.email, phone: f.phone, location: f.location, country: f.country,
    genre: f.genre, streaming: f.streaming, instagram: f.instagram, bio: f.bio,
    adult: adult === true,
    website: f.website, // honeypot: people never see or fill it
  };
}
