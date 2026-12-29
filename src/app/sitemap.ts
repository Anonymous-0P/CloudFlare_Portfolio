import type { MetadataRoute } from "next";
import { projects } from "@/data/portfolio";
import { origin } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...projects.map((p) => `/work/${p.slug}/`)].map((path) => ({
    url: origin + path,
  }));
}
