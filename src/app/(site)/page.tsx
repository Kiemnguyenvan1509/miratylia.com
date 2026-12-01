import { categories, type CategorySlug } from "@/config/site";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { getSiteContent } from "@/lib/content";
import { BRAND_OG_IMAGE, firstDescription, pageMetadata } from "@/lib/seo";
import { getProductsByIds } from "@/lib/catalog";
import { Hero } from "@/components/home/Hero";
import { CategorySection } from "@/components/home/CategorySection";
import { CollectionTeaser } from "@/components/home/CollectionTeaser";
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { ZaloCtaBand } from "@/components/home/ZaloCtaBand";

/**
 * Trang chủ (BRIEF mục 2): Hero → 3 không gian Nước hoa / Hoa tươi / Hoa sáp
 * → Bộ sưu tập nổi bật → Giới thiệu → Dải tư vấn Zalo.
 */
/** Trang chủ: ảnh thương hiệu 1200×630, mô tả lấy từ đoạn giới thiệu hero (admin sửa được). */
export async function generateMetadata(): Promise<Metadata> {
  const { hero } = (await getSiteContent()).home;
  return pageMetadata({
    absoluteTitle: `${site.name} — Nước hoa, Hoa tươi & Hoa sáp`,
    description: firstDescription(hero.description, site.description),
    path: "/",
    image: BRAND_OG_IMAGE,
  });
}

export default async function HomePage() {
  const { categories: categoryHome, collectionTeaser } = (await getSiteContent()).home;
  const slugs = Object.keys(categories) as CategorySlug[];
  const sections = await Promise.all(
    slugs.map(async (slug) => ({
      slug,
      featured: await getProductsByIds(categoryHome[slug].featuredIds),
      products: await getProductsByIds(categoryHome[slug].carouselIds),
    })),
  );
  const collection = await getProductsByIds(collectionTeaser.productIds);

  return (
    <>
      <Hero />
      {sections.map((s) => (
        <CategorySection
          key={s.slug}
          slug={s.slug}
          content={categoryHome[s.slug]}
          featured={s.featured}
          products={s.products}
          reverse={s.slug === "hoa-tuoi"}
        />
      ))}
      <CollectionTeaser products={collection} content={collectionTeaser} />
      <AboutTeaser />
      <ZaloCtaBand />
    </>
  );
}
