import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { categories, type CategorySlug } from "@/config/site";
import type { CategoryHomeContent } from "@/lib/content/schema";
import type { Product } from "@/types/catalog";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { FeatureCard } from "@/components/product/FeatureCard";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ZaloButton } from "@/components/zalo/ZaloButton";

type CategorySectionProps = {
  slug: CategorySlug;
  content: CategoryHomeContent;
  featured: Product[];
  products: Product[];
  /** Đảo chiều ảnh lớn sang phải (section Hoa tươi — BRIEF khu vực 3) */
  reverse?: boolean;
};

/**
 * Một "không gian mua sắm" trên trang chủ (BRIEF khu vực 2–4):
 * thanh phân cách màu danh mục → tiêu đề & giới thiệu → 1 ảnh chủ đề lớn + 2 sản phẩm nổi bật
 * → carousel sản phẩm → nút "Xem tất cả".
 */
export function CategorySection({ slug, content, featured, products, reverse }: CategorySectionProps) {
  const theme = categories[slug];

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-title`}
      className="relative py-20 lg:py-24"
      style={{ background: theme.gradient }}
    >
      {/* Đường phân cách ngang 3.5px theo màu danh mục (BRIEF mục 3) */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[3.5px]" style={{ background: theme.accent }} />

      <Container className="flex flex-col gap-12 lg:gap-14">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="flex items-center gap-2.5" style={{ color: theme.accentText }}>
              <span className="h-px w-6 bg-current" aria-hidden />
              <span className="text-label-uppercase uppercase">
                {theme.name} · {content.eyebrow}
              </span>
            </div>
            <h2 id={`${slug}-title`} className="text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              {content.title}
            </h2>
            <p className="text-body-md font-light text-on-surface-variant">{content.intro}</p>
          </div>
          <Link
            href={theme.href}
            className="group/link hidden shrink-0 items-center gap-2 text-label-button transition-colors hover:text-primary lg:inline-flex"
            style={{ color: theme.accentText }}
          >
            Xem tất cả {theme.name.toLowerCase()}
            <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-1" aria-hidden />
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Ảnh chủ đề lớn — luôn ở trên trên mobile */}
          <Reveal className={`lg:col-span-7 ${reverse ? "lg:order-2" : ""}`}>
            <div className="group relative flex h-full min-h-[380px] items-end overflow-hidden rounded-2xl shadow-soft sm:min-h-[440px] lg:min-h-[480px]">
              <Image
                src={content.theme.image}
                alt={content.theme.alt}
                fill
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
              />
              <div aria-hidden className="absolute inset-0" style={{ background: theme.overlay }} />
              <div className="relative z-10 flex max-w-lg flex-col gap-3 p-6 text-white sm:p-8 md:p-10">
                <span className="text-label-uppercase text-white/85 uppercase">{content.theme.eyebrow}</span>
                <h3 className="text-headline-md">{content.theme.title}</h3>
                <p className="text-body-sm font-light text-white/85">{content.theme.description}</p>
                <div className="pt-2">
                  {/* Đặc Tả: nút tư vấn tại từng danh mục trên trang chủ */}
                  <ZaloButton
                    context={{ type: "category", categoryName: theme.name }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-zalo bg-zalo px-5 text-label-button text-white shadow-md transition-all hover:bg-zalo-hover hover:shadow-zalo"
                  >
                    <MessageCircle className="size-[18px]" aria-hidden />
                    {content.theme.zaloLabel}
                  </ZaloButton>
                </div>
              </div>
            </div>
          </Reveal>

          {/* 2 sản phẩm nổi bật */}
          <div className={`flex flex-col gap-6 lg:col-span-5 ${reverse ? "lg:order-1" : ""}`}>
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i + 1) * 100} className="flex flex-1">
                <FeatureCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <ProductCarousel title={content.carouselTitle} accent={theme.accent}>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} showBadge={false} />
            ))}
          </ProductCarousel>
        </Reveal>

        <div className="flex justify-center">
          <Link
            href={theme.href}
            className="group/cta inline-flex min-h-12 items-center gap-3 rounded-lg border border-(--cat) px-8 text-label-button tracking-wider text-(--cat) uppercase transition-all duration-300 hover:bg-(--cat) hover:text-white"
            style={{ "--cat": theme.accentText } as React.CSSProperties}
          >
            <span className="relative z-10">Xem tất cả {theme.name.toLowerCase()}</span>
            <ArrowRight className="relative z-10 size-4 transition-transform group-hover/cta:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  );
}
