import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HomeContent } from "@/lib/content/schema";
import type { Product } from "@/types/catalog";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ProductCard } from "@/components/product/ProductCard";

/** Bộ sưu tập nổi bật (bản Stitch, section 5): sản phẩm do admin chọn từ cả 3 nhóm. */
export function CollectionTeaser({ products, content }: { products: Product[]; content: HomeContent["collectionTeaser"] }) {
  return (
    <section aria-labelledby="bo-suu-tap-title" className="cv-auto relative bg-surface py-20 lg:py-24">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[3.5px] bg-bronze-light" />
      <Container className="flex flex-col gap-12">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="text-label-uppercase text-primary uppercase">{content.eyebrow}</span>
          <h2 id="bo-suu-tap-title" className="text-headline-lg-mobile lg:text-headline-lg">
            {content.title}
          </h2>
          <p className="text-body-md font-light text-on-surface-variant">{content.intro}</p>
        </Reveal>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {products.map((p, i) => (
            // Mobile chỉ hiện 3 sản phẩm để trang không quá dài
            <li key={p.id} className={i >= 3 ? "hidden sm:block" : ""}>
              <Reveal delay={(i % 3) * 100} className="h-full">
                <ProductCard product={p} aspect="landscape" />
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="flex justify-center">
          <Link
            href="/bo-suu-tap"
            className="group inline-flex min-h-12 items-center gap-3 rounded-lg bg-charcoal px-8 text-label-button tracking-wider text-canvas uppercase transition-colors duration-300 hover:bg-primary"
          >
            Xem bộ sưu tập
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  );
}
