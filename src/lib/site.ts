import type { Metadata } from "next";
import { profile } from "@/data/portfolio";
export const origin = new URL(
  process.env.SITE_URL || "https://prakashkarekar.dpdns.org",
).origin;
export function pageMetadata(
  title: string,
  description: string,
  slug?: string,
): Metadata {
  const url = origin + (slug ? `/work/${slug}/` : "/");
  const image = {
    url: `${origin}/share/${slug || "portfolio"}.png`,
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: profile.name,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
