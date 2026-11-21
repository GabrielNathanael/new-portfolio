import { Bodoni_Moda, IBM_Plex_Mono } from "next/font/google";

/**
 * Display / headings: Bodoni Moda (high-contrast Didone serif).
 */
export const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

/**
 * Body / sans: Satoshi (Fontshare) — bundled locally in /public/fonts and
 * declared via @font-face in globals.css so the family name stays "Satoshi".
 * This object exists only so the root layout can keep its variable-class API.
 */
export const body = { variable: "" };

export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});
