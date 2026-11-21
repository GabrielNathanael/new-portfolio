import { Bodoni_Moda, IBM_Plex_Mono } from "next/font/google";

export const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

/** Satoshi is declared via @font-face in globals.css (family name "Satoshi"). */
export const body = { variable: "" };

export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});
