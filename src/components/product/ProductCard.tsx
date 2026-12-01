import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { categories } from "@/config/site";
import { defaultVariant, productHref, STOCK_LABELS } from "@/lib/product";
import type { Product } from "@/types/catalog";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { PriceTag } from "./PriceTag";
import { productMeta } from "./productMeta";

type ProductCardProps = {
  product: Product;
  /** Tỉ lệ ảnh: "square" cho carousel, "landscape" (4:3) cho lưới bộ sưu tập */
  aspect?: "square" | "landscape";
  /** Hiện huy hiệu tên danh mục trên ảnh */
  showBadge?: boolean;
};

/**
 * Thẻ sản phẩm (carousel, danh sách, bộ sưu tập): ảnh, danh mục, tên, mô tả ngắn, giá,
 * nút "Chi tiết" + "Nhắn Zalo" (Đặc Tả: nút liên hệ ở mỗi sản phẩm).
 */
export function ProductCard({ product, aspect = "square", showBadge = true }: ProductCardProps) {
  const theme = categories[product.category];
  const image = product.images[0];
  const href = productHref(product);
  const variant = defaultVariant(product);

  return (
    <article className="group relative flex h-full flex-col justify-between rounded-2xl bg-surface-container-lowest p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-5">
      <div className="flex flex-col gap-3">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className={`relative block w-full overflow-hidden rounded-xl bg-surface-container ${
            aspect === "square" ? "aspect-square" : "aspect-[4/3]"
          }`}
        >
          {image && (
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 80vw"
              draggable={false}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.04]"
            />
          )}
          {showBadge && (
            <span
              className="absolute top-3 left-3 rounded px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white uppercase"
              style={{ background: theme.accentText }}
            >
              {theme.name}
            </span>
          )}
          {product.stockStatus && product.stockStatus !== "in_stock" && (
            <span className="absolute right-3 bottom-3 rounded-full bg-surface-container-lowest/95 px-2.5 py-1 text-[11px] font-semibold text-on-surface shadow-sm">
              {STOCK_LABELS[product.stockStatus]}
            </span>
          )}
        </Link>
        <div className="flex flex-col gap-1">
          <span className="text-label-uppercase text-secondary uppercase">{productMeta(product)}</span>
          <h3 className="font-serif text-[19px] leading-snug text-on-surface transition-colors group-hover:text-primary">
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {product.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-body-sm text-on-surface-variant">{product.shortDescription}</p>
        </div>
      </div>

      <div className="relative z-10 flex flex-col gap-3 pt-4">
        <PriceTag product={product} className="text-body-md" />
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={href}
            className="flex min-h-11 items-center justify-center rounded-lg bg-surface-container text-label-button text-on-surface transition-colors hover:bg-surface-container-high"
          >
            Chi tiết
          </Link>
          <ZaloButton
            context={{ type: "product", productName: product.name, variantName: variant?.name }}
            aria-label={`Nhắn Zalo tư vấn ${product.name}`}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-zalo text-label-button text-white transition-colors hover:bg-zalo-hover"
          >
            <MessageCircle className="size-4" aria-hidden />
            Nhắn Zalo
          </ZaloButton>
        </div>
      </div>
    </article>
  );
}
