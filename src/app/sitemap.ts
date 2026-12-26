import type { MetadataRoute } from "next";
import { projectOrder } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, priority: 1 }, ...projectOrder.map((slug) => ({ url: `${siteUrl}/work/${slug}`, priority: 0.8 }))];
}
