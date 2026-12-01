import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { categories } from "@/config/site";
import { defaultVariant, productHref } from "@/lib/product";
import type { Product } from "@/types/catalog";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { PriceTag } from "./PriceTag";
import { productMeta } from "./productMeta";

/** Thẻ sản phẩm nổi bật dạng ngang, nằm cạnh ảnh chủ đề lớn (bố cục "1 ảnh lớn + 2 ảnh nhỏ" của BRIEF). */
export function FeatureCard({ product }: { product: Product }) {
  const theme = categories[product.category];
  const image = product.images[0];
  const href = productHref(product);
  const variant = defaultVariant(product);

  return (
    <article className="group relative flex w-full min-w-0 flex-1 items-stretch gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:gap-5 sm:p-5">
      <div className="relative w-28 shrink-0 overflow-hidden rounded-xl bg-surface-container sm:w-40">
        {image && (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="160px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
        <span className="truncate text-label-uppercase uppercase" style={{ color: theme.accentText }}>
          {productMeta(product)}
        </span>
        <h3 className="font-serif text-headline-sm text-on-surface transition-colors group-hover:text-primary">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-body-sm text-on-surface-variant">{product.shortDescription}</p>
        <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-2">
          <PriceTag product={product} className="text-body-md" />
          <ZaloButton
            context={{ type: "product", productName: product.name, variantName: variant?.name }}
            aria-label={`Tư vấn Zalo về ${product.name}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-zalo px-3.5 text-body-sm font-medium text-white transition-colors hover:bg-zalo-hover"
          >
            <MessageCircle className="size-4" aria-hidden />
            Tư vấn Zalo
          </ZaloButton>
        </div>
      </div>
    </article>
  );
}
