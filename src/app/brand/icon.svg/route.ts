import { initials } from "@/lib/brand";
import { getSiteConfig } from "@/lib/r2Client";

export const revalidate = 3600;

/*
 * A monogram built from the configured name. The demo config uses it as the
 * favicon and photo, so a fresh fork has an icon of its own before it adds one.
 */
export async function GET() {
  const { identity, seo } = await getSiteConfig();
  const text = initials(identity.name);
  const size = text.length > 1 ? 26 : 32;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${seo.themeColor}"/>
  <text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="600" fill="#F5F5F4">${text}</text>
</svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
