import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/r2Client";

function iconType(src: string) {
  const ext = src.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "svg") return "image/svg+xml";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/x-icon";
}

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { identity, seo, assets } = await getSiteConfig();
  return {
    name: identity.name,
    short_name: identity.name.split(" ")[0],
    description: seo.defaultDescription,
    start_url: "/",
    display: "standalone",
    theme_color: seo.themeColor,
    background_color: seo.themeColor,
    icons: [{ src: assets.favicon, sizes: "any", type: iconType(assets.favicon) }],
  };
}
