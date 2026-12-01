import Image from "next/image";
import type { Metadata } from "next";
import { categories, type CategorySlug } from "@/config/site";
import { getSiteContent } from "@/lib/content";
import { BRAND_OG_IMAGE, firstDescription, pageMetadata } from "@/lib/seo";
import { getProductsByCategory } from "@/lib/catalog";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CategoryBrowser } from "./CategoryBrowser";
import { ConsultBanner } from "./ConsultBanner";

export async function categoryMetadata(slug: CategorySlug): Promise<Metadata> {
  const page = (await getSiteContent()).categoryPages[slug];
  return pageMetadata({
    title: categories[slug].name,
    description: firstDescription(page.intro, page.title),
    path: categories[slug].href,
    image: page.image ? { url: page.image, alt: page.imageAlt || categories[slug].name } : BRAND_OG_IMAGE,
  });
}

/**
 * Trang danh mục dùng chung cho /nuoc-hoa, /hoa-tuoi, /hoa-sap (bản Stitch "Danh mục ...").
 * Đầu trang theo màu danh mục → danh sách + lọc giá → dải tư vấn Zalo.
 */
export async function CategoryPage({ slug }: { slug: CategorySlug }) {
  const theme = categories[slug];
  const page = (await getSiteContent()).categoryPages[slug];
  const products = await getProductsByCategory(slug);

  return (
    <>
      <section className="relative overflow-hidden pt-header" style={{ background: theme.gradient }}>
        <Container className="grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-12 lg:gap-12 lg:py-14">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: theme.name }]} />
            <div className="flex items-center gap-2.5 pt-2" style={{ color: theme.accentText }}>
              <span className="h-px w-6 bg-current" aria-hidden />
              <span className="text-label-uppercase uppercase">{page.eyebrow}</span>
            </div>
            <h1 className="text-display-hero-mobile text-balance text-on-surface lg:text-[48px] lg:leading-[58px]">
              {page.title}
            </h1>
            <div aria-hidden className="h-[3.5px] w-20 rounded-full" style={{ background: theme.accent }} />
            <p className="max-w-2xl text-body-lg text-on-surface-variant">{page.intro}</p>
          </div>
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl shadow-soft sm:block lg:col-span-5">
            <Image src={page.image} alt={page.imageAlt} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
          </div>
        </Container>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3.5px]" style={{ background: theme.accent }} />
      </section>

      <section aria-label={`Danh sách ${theme.name.toLowerCase()}`} className="py-10 lg:py-14">
        <Container>
          <CategoryBrowser categoryName={theme.name} products={products} priceRanges={page.priceRanges} />
        </Container>
      </section>

      <ConsultBanner category={slug} image={page.image} {...page.consult} />
    </>
  );
}
