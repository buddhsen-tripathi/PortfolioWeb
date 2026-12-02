import type { SiteConfig } from "@/site.config";

/*
 * A section exists only while its list in the config has entries. Empty the
 * list (e.g. `hackathons: []`) and the section leaves the home page, its page
 * returns 404, and its links drop out of the header, 404 page and sitemap.
 */
const LISTS = {
  "/projects": (c: SiteConfig) => c.projects,
  "/experience": (c: SiteConfig) => c.experiences,
  "/hackathons": (c: SiteConfig) => c.hackathons,
  "/research": (c: SiteConfig) => c.research,
} as const;

/** False for a section page whose config list is empty; true for any other path. */
export function hasSection(config: SiteConfig, path: string): boolean {
  const list = LISTS[path as keyof typeof LISTS];
  return list ? list(config).length > 0 : true;
}

/** The header links, minus pages whose sections are empty. */
export function visibleNav(config: SiteConfig): SiteConfig["nav"] {
  return config.nav.filter((link) => hasSection(config, link.path));
}
