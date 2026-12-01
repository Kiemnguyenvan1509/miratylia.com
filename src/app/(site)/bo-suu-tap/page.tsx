import type { Metadata } from "next";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { getCollections, getProductsByIds } from "@/lib/catalog";
import { BRAND_OG_IMAGE, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { ZaloCtaBand } from "@/components/home/ZaloCtaBand";

const intro =
  "Những bộ sưu tập được tuyển chọn từ cả ba không gian nước hoa, hoa tươi và hoa sáp — gợi ý sẵn cho từng dịp tặng quà và phong cách sống.";

/** Ảnh chia sẻ: ảnh bìa bộ sưu tập đầu tiên (admin chọn), không có thì ảnh thương hiệu. */
export async function generateMetadata(): Promise<Metadata> {
  const first = (await getCollections())[0];
  return pageMetadata({
    title: "Bộ sưu tập",
    description: intro,
    path: "/bo-suu-tap",
    image: first?.imageUrl ? { url: first.imageUrl, alt: first.name } : BRAND_OG_IMAGE,
  });
}

/** Trang Bộ sưu tập (Đặc Tả: tổng hợp sản phẩm nổi bật của cả 3 nhóm, admin tự chọn). */
export default async function CollectionsPage() {
  const collections = await getCollections();
  const withProducts = await Promise.all(
    collections.map(async (c) => ({ ...c, products: await getProductsByIds(c.productIds) })),
  );

  return (
    <>
      <PageHeader eyebrow="Mira Tylia Curations" title="Bộ Sưu Tập Tuyển Chọn" crumb="Bộ sưu tập" intro={intro}>
        <nav aria-label="Các bộ sưu tập" className="pt-2">
          <ul className="flex flex-wrap gap-2">
            {collections.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.slug}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-surface-container-lowest px-4 text-body-sm font-medium text-on-surface shadow-sm transition-colors hover:bg-primary hover:text-on-primary"
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      {withProducts.map((c, i) => (
        <section
          key={c.id}
          id={c.slug}
          aria-labelledby={`${c.slug}-title`}
          className={`py-14 lg:py-20 ${i % 2 === 1 ? "bg-sand/40" : ""}`}
        >
          <Container className="flex flex-col gap-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
              <Reveal className={`lg:col-span-6 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
                  <Image
                    src={c.imageUrl}
                    alt={c.name}
                    fill
                    sizes="(min-width: 1024px) 620px, 100vw"
                    className="object-cover transition-transform duration-[1200ms] hover:scale-[1.03]"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-surface-container-lowest/90 px-3 py-1 text-body-sm font-medium text-on-surface backdrop-blur-sm">
                    {c.products.length} sản phẩm
                  </span>
                </div>
              </Reveal>
              <Reveal delay={100} className={`flex flex-col gap-4 lg:col-span-6 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                {c.eyebrow && <span className="text-label-uppercase text-primary uppercase">{c.eyebrow}</span>}
                <h2 id={`${c.slug}-title`} className="text-headline-lg-mobile lg:text-headline-lg">
                  {c.name}
                </h2>
                <p className="text-body-lg text-on-surface-variant">{c.description}</p>
                {c.highlights && (
                  <ul className="flex flex-wrap gap-2">
                    {c.highlights.map((h) => (
                      <li key={h} className="rounded-full border border-primary/25 bg-blush/50 px-3 py-1 text-body-sm text-bronze-deep">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="pt-2">
                  <ZaloButton
                    context={{ type: "collection", collectionName: c.name }}
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-zalo bg-zalo px-6 text-label-button text-white transition-all hover:bg-zalo-hover hover:shadow-zalo"
                  >
                    <MessageCircle className="size-5" aria-hidden />
                    Tư vấn bộ sưu tập này
                  </ZaloButton>
                </div>
              </Reveal>
            </div>

            <ProductCarousel title={`Sản phẩm trong "${c.name}"`}>
              {c.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </ProductCarousel>
          </Container>
        </section>
      ))}

      <ZaloCtaBand />
    </>
  );
}
