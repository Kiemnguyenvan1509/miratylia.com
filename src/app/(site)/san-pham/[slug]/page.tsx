import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Camera, ChevronDown, Gift, MessageCircle, Store } from "lucide-react";
import { categories, site } from "@/config/site";
import { getSiteContent } from "@/lib/content";
import { canShowPrice } from "@/lib/product";
import { minPrice } from "@/lib/format";
import { firstDescription, pageMetadata, productOgImage } from "@/lib/seo";
import { getAllProductSlugs, getProductBySlug, getRelatedProducts, productHref } from "@/lib/catalog";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Reveal } from "@/components/motion/Reveal";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { productSpecs, variantLabel } from "@/components/product/productSpecs";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  // Không tồn tại / bị ẩn / trong thùng rác → trang 404 (Next tự gắn noindex), dùng metadata mặc định.
  if (!product) return {};
  const { settings } = await getSiteContent();
  const price = canShowPrice(product, settings.showPrices) ? minPrice(product) : null;
  return pageMetadata({
    title: product.name,
    // Thiếu mô tả ngắn → lấy đầu mô tả chi tiết → mô tả thương hiệu.
    description: firstDescription(product.shortDescription, product.description),
    path: productHref(product),
    image: productOgImage(product),
    other:
      price !== null
        ? { "product:price:amount": String(price), "product:price:currency": "VND" }
        : undefined,
  });
}

const assuranceIcons = { message: MessageCircle, store: Store, camera: Camera, gift: Gift };

/** Trang chi tiết sản phẩm (Đặc Tả mục 3 + bản Stitch "Chi tiết sản phẩm"). */
/**
 * Đọc `params` BÊN TRONG <Suspense> (Next 16 + Cache Components + Partial Prefetching):
 * sản phẩm admin thêm sau khi build vẫn có tiêu đề/mô tả đúng và không bị gắn noindex.
 * Nếu đọc params ở ngoài, khung trang dựng sẵn cho đường dẫn chưa biết mang trạng thái "không tìm thấy".
 */
export default function ProductPage(props: PageProps<"/san-pham/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[80svh] pt-header" aria-busy="true" />}>
      <ProductContent {...props} />
    </Suspense>
  );
}

async function ProductContent({ params }: PageProps<"/san-pham/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const theme = categories[product.category];
  const related = await getRelatedProducts(product);
  const specs = productSpecs(product);
  const { settings: contact, assurances: productAssurances } = await getSiteContent();
  const availability = {
    in_stock: "https://schema.org/InStock",
    preorder: "https://schema.org/PreOrder",
    out_of_stock: "https://schema.org/OutOfStock",
  }[product.stockStatus ?? "in_stock"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => new URL(i.url, site.url).toString()),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    category: theme.name,
    ...(canShowPrice(product, contact.showPrices) && product.variants.length > 0
      ? {
          offers: product.variants.map((v) => ({
            "@type": "Offer",
            name: v.name,
            price: v.price,
            priceCurrency: "VND",
            availability,
            url: new URL(productHref(product), site.url).toString(),
          })),
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="pt-header" style={{ background: theme.gradient }}>
        <Container className="pt-6 pb-2">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: theme.name, href: theme.href },
              { label: product.name },
            ]}
          />
        </Container>

        <Container className="grid grid-cols-1 gap-10 py-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-6 lg:py-10">
          {/* Ảnh (desktop: cột trái, hàng 1) */}
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          {/* Thông tin + mua qua Zalo (desktop: cột phải, kéo dài 2 hàng; mobile: ngay dưới ảnh) */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="flex flex-col gap-3">
              <span className="text-label-uppercase uppercase" style={{ color: theme.accentText }}>
                {[theme.name, product.brand].filter(Boolean).join(" · ")}
              </span>
              <h1 className="text-headline-lg-mobile text-balance text-on-surface lg:text-headline-lg">{product.name}</h1>
              <p className="font-serif text-[19px] leading-relaxed text-on-surface-variant italic">“{product.shortDescription}”</p>
            </div>

            <ProductPurchase product={product} variantLabel={variantLabel(product)} />

            <dl className="grid grid-cols-2 gap-3">
              {specs.map((s) => (
                <div key={s.label} className="flex flex-col gap-0.5 rounded-xl bg-surface-container-lowest/70 p-3">
                  <dt className="text-[11px] font-semibold tracking-[0.12em] text-secondary uppercase">{s.label}</dt>
                  <dd className="text-body-md text-on-surface">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Cam kết (desktop: dưới ảnh; mobile: sau khối mua hàng) */}
          <div className="lg:col-span-7 lg:self-start">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {productAssurances.map((a) => {
                const Icon = assuranceIcons[a.icon];
                return (
                  <li key={a.title} className="flex items-center gap-3 rounded-xl bg-surface-container-lowest/80 p-3 shadow-sm">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
                      <Icon className="size-[18px]" aria-hidden />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-body-sm font-semibold text-on-surface">{a.title}</span>
                      <span className="text-[12px] leading-4 text-on-surface-variant">{a.text}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </div>

      {/* Thông tin chi tiết dạng mở/đóng */}
      <section aria-label="Thông tin chi tiết" className="cv-auto py-12 lg:py-16">
        <Container className="max-w-4xl">
          <div className="flex flex-col divide-y divide-charcoal/10 border-y border-charcoal/10">
            <details open className="group py-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-serif text-headline-sm [&::-webkit-details-marker]:hidden">
                Mô tả sản phẩm
                <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-5 text-body-lg text-on-surface-variant">{product.description}</p>
            </details>
            {contact.policies.map((p) => (
              <details key={p.title} className="group py-2">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-serif text-headline-sm [&::-webkit-details-marker]:hidden">
                  {p.title}
                  <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="pb-5 text-body-md text-on-surface-variant">{p.content}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="lien-quan" className="cv-auto bg-sand/40 py-14 lg:py-20">
          <Container className="flex flex-col gap-8">
            <Reveal className="flex flex-col gap-2">
              <span className="text-label-uppercase text-primary uppercase">Có thể bạn sẽ thích</span>
              <h2 id="lien-quan" className="text-headline-lg-mobile lg:text-headline-lg">
                Gợi ý cùng không gian {theme.name.toLowerCase()}
              </h2>
            </Reveal>
            <ProductCarousel title="Sản phẩm liên quan" accent={theme.accent}>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} showBadge={p.category !== product.category} />
              ))}
            </ProductCarousel>
          </Container>
        </section>
      )}
    </>
  );
}
