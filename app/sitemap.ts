import type { MetadataRoute } from "next";
import { site, pages } from "@/lib/pages";
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages).map((path) => ({ url: site + path }));
}
