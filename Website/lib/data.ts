/* Artists and releases come from TEOS (lib/teos.ts fetchRoster), not from this file (site completion, 2026-12-02). */

/* ─── Ecosystem links ─── */
export const ECOSYSTEM = [
  {
    name: "TáraDomeMusik",
    url: "/",
    active: true,
    color: "#ff6a3d",
    logo: "/images/logo-taradomemusik.png",
  },
  {
    name: "TáraDomeFilms",
    url: "/films",
    active: true,
    color: "#7c3aed",
    logo: "/images/logo-taradomefilms.png",
  },
  {
    name: "TáraTech",
    url: "https://taratechent.com",
    active: true,
    color: "#2fe6b8",
    logo: "/images/logo-taratech.png",
  },
] as const;

/* ─── Site metadata ─── */
export const SITE = {
  name: "TáraDomeMusik",
  tagline: "African Artistry. Global Legacy.",
  description:
    "Building lasting, profitable careers for our artists through transparent, data-informed, and creatively empowering partnership.",
  url: "https://taradomemusik.com",
  email: {
    general: "info@taradomemusik.com",
    booking: "booking@taradomemusik.com",
  },
  phone: {
    lagos: "+2349160123499",
    usa: "+16783798706",
  },
  // The one postal address (TEOS privacy phase 1, review I-5): the same value as TEOS
  // privacy.config.ts POSTAL_ADDRESS. Owner decision 19 Oct 2026: TáraDomeMusik Limited
  // (RC 1903598) uses this address for notices and email footers. release-gate.mjs (run by
  // next.config.mjs) refuses to build if it is ever set back to the placeholder.
  address: "#5/7 Ademola Street, Ikoyi, Lagos, Nigeria",
  founded: 2021,
  parentLogo: "/images/logo-taradome-parent.png",
} as const;
