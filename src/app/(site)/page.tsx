import { categories, type CategorySlug } from "@/config/site";
import { getSiteContent } from "@/lib/content";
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
