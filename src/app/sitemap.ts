import type { MetadataRoute } from "next";
import { categories, site } from "@/config/site";
import { getAllProducts, productHref } from "@/lib/catalog";
import { getPostSummaries } from "@/lib/blog";
import { BLOG_PATH, POST_CATEGORY_SLUGS, postCategoryHref, postHref } from "@/config/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([getAllProducts(), getPostSummaries()]);
  const staticPages = ["/", "/bo-suu-tap", BLOG_PATH, "/ve-chung-toi", "/lien-he"];
  return [
    ...staticPages.map((path) => ({ url: `${site.url}${path === "/" ? "" : path}`, priority: path === "/" ? 1 : 0.6 })),
    ...Object.values(categories).map((c) => ({ url: `${site.url}${c.href}`, priority: 0.9 })),
    ...products.map((p) => ({ url: `${site.url}${productHref(p)}`, lastModified: p.createdAt, priority: 0.7 })),
    ...POST_CATEGORY_SLUGS.map((c) => ({ url: `${site.url}${postCategoryHref(c)}`, priority: 0.5 })),
    ...posts.map((p) => ({ url: `${site.url}${postHref(p.slug)}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
