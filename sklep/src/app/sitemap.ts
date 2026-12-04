import type { MetadataRoute } from "next";
import { legalNav, siteConfig } from "@/config/site";
import { PRODUCTS } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${siteConfig.url}${path}`;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/sklep"), changeFrequency: "weekly", priority: 0.9 },
    ...PRODUCTS.map((p) => ({ url: url(`/sklep/${p.slug}`), changeFrequency: "weekly" as const, priority: 0.9, images: [url(p.images[0].src)] })),
    { url: url("/kontakt"), changeFrequency: "yearly", priority: 0.4 },
    ...legalNav.map((item) => ({ url: url(item.href), changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
