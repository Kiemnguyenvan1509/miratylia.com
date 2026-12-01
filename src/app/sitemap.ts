import type { MetadataRoute } from "next";
import { categories, site } from "@/config/site";
import { getAllProducts, productHref } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllProducts();
  const staticPages = ["/", "/bo-suu-tap", "/ve-chung-toi", "/lien-he"];
  return [
    ...staticPages.map((path) => ({ url: `${site.url}${path === "/" ? "" : path}`, priority: path === "/" ? 1 : 0.6 })),
    ...Object.values(categories).map((c) => ({ url: `${site.url}${c.href}`, priority: 0.9 })),
    ...products.map((p) => ({ url: `${site.url}${productHref(p)}`, lastModified: p.createdAt, priority: 0.7 })),
  ];
}
