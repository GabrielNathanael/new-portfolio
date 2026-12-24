export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/project", label: "Projects", icon: "folder_open" },
  { href: "/experience", label: "Experience", icon: "work" },
  { href: "/certificates", label: "Certificates", icon: "workspace_premium" },
  { href: "/about", label: "About", icon: "person" },
  { href: "/contact", label: "Contact", icon: "mail" },
] as const;

/** Destinations that fit in the compact navigation dock (Home lives in the brand). */
export const BOTTOM_NAV_HREFS = ["/project", "/experience", "/certificates", "/about", "/contact"] as const;

export function isActiveHref(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
