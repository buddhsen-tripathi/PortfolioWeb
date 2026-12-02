import { ImageResponse } from "next/og";
import { initials } from "@/lib/brand";
import { getSiteConfig } from "@/lib/r2Client";

export const revalidate = 3600;

/*
 * The default social card (1200×630), drawn from the config: name, title,
 * description and site address. Set `assets.ogImage` to your own image to
 * replace it.
 */
export async function GET() {
  const { identity, seo, contact } = await getSiteConfig();
  let host = contact.url;
  try {
    host = new URL(contact.url).host.replace(/^www\./, "");
  } catch {}
  const subtitle = [identity.title, identity.tagline].filter(Boolean).join(" · ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: seo.themeColor,
          color: "#F5F5F4",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 88,
            height: 88,
            borderRadius: 20,
            border: "2px solid rgba(245,245,244,0.25)",
            fontSize: 36,
            fontWeight: 600,
          }}
        >
          {initials(identity.name)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{identity.name}</div>
          {subtitle && <div style={{ fontSize: 34, color: "rgba(245,245,244,0.75)" }}>{subtitle}</div>}
          <div style={{ fontSize: 28, color: "rgba(245,245,244,0.55)", maxWidth: 980, lineHeight: 1.35 }}>
            {seo.defaultDescription}
          </div>
        </div>
        <div style={{ fontSize: 26, color: "rgba(245,245,244,0.55)" }}>{host}</div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
