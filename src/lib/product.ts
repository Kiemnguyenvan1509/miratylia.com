/**
 * Hàm tiện ích cho sản phẩm, dùng được cả ở Server và Client Component
 * (không đụng tới database — phần đọc dữ liệu nằm ở lib/catalog.ts, chỉ chạy phía server).
 */
import type { Product } from "@/types/catalog";

/** Phiên bản mặc định (hoặc phiên bản đầu tiên) — dùng cho nút Zalo trên thẻ sản phẩm. */
export function defaultVariant(product: Pick<Product, "variants">) {
  return product.variants.find((v) => v.isDefault) ?? product.variants[0];
}

export function productHref(product: Pick<Product, "slug">) {
  return `/san-pham/${product.slug}`;
}
