import type { Product } from "@/types/catalog";

const vnd = new Intl.NumberFormat("vi-VN");

/** 1200000 -> "1.200.000₫" */
export function formatPrice(value: number): string {
  return `${vnd.format(value)}₫`;
}

/** Giá thấp nhất trong các phiên bản — dùng cho thẻ sản phẩm và bộ lọc giá. */
export function minPrice(product: Pick<Product, "variants">): number | null {
  if (product.variants.length === 0) return null;
  return Math.min(...product.variants.map((v) => v.price));
}

/** "1.200.000₫" nếu 1 phiên bản (hoặc mọi phiên bản cùng giá), "Từ 1.200.000₫" nếu nhiều giá. */
export function displayPrice(product: Pick<Product, "variants">): string | null {
  const min = minPrice(product);
  if (min === null) return null;
  const hasRange = product.variants.some((v) => v.price !== min);
  return hasRange ? `Từ ${formatPrice(min)}` : formatPrice(min);
}
