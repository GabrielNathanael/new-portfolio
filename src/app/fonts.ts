import { Roboto, Roboto_Mono } from "next/font/google";

/**
 * Material Design 3 typeface: Roboto.
 * Display, headlines and body all come from this one variable font.
 */
export const body = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

/** Display type uses the same Roboto family (no serif anywhere). */
export const display = body;

/** Technical micro-labels (periods, counts, code-ish metadata). */
export const mono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-roboto-mono",
  display: "swap",
});
