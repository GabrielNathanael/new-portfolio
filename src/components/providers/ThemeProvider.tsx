"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      // Namespaced key: stale `theme=dark` values left in old browser profiles
      // must not make one browser render differently from another.
      storageKey="portfolio-theme"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}