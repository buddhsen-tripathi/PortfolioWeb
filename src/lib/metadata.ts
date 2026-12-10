import type { Metadata } from "next";
import { siteConfig, type SiteConfig } from "@/site.config";

interface BuildMetadataInput {
  title?: string;
  /** Replaces `title` exactly as written: the site's title template (" | Your Name") isn't added. */
  seoTitle?: string;
  description?: string;
  path?: string;
  image?: string;
  config?: SiteConfig;
}

/**
 * Builds a Next.js Metadata object for a page, inheriting site defaults.
 * Pass only what differs per page; everything else falls back to config.seo.
 */
export function buildMetadata({
  title,
  seoTitle,
  description,
  path = "",
  image,
  config = siteConfig,
}: BuildMetadataInput = {}): Metadata {
  const { contact, seo, assets, identity } = config;
  const url = `${contact.url}${path}`;
  // Social cards get the same title as the browser tab (layout.tsx applies the template there).
  const fullTitle = seoTitle ?? (title ? seo.titleTemplate.replace("%s", title) : seo.defaultTitle);
  const pageDescription = description ?? seo.defaultDescription;
  const pageImage = image ?? assets.ogImage;

  return {
    title: seoTitle ? { absolute: seoTitle } : (title ?? seo.defaultTitle),
    description: pageDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: seo.locale,
      url,
      title: fullTitle,
      description: pageDescription,
      siteName: identity.name,
      images: [
        {
          url: pageImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: pageDescription,
      images: [pageImage],
      creator: seo.twitterHandle,
    },
  };
}
