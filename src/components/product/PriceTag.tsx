"use client";

import { displayPrice } from "@/lib/format";
import { canShowPrice } from "@/lib/product";
import type { Product } from "@/types/catalog";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";

type PriceTagProps = { product: Pick<Product, "variants" | "hidePrice">; className?: string };

/**
 * Hiển thị giá theo quy tắc giai đoạn 6:
 * - 1 phiên bản: "1.850.000₫"; nhiều mức giá: "Từ 1.200.000₫"
 * - Không có giá, admin tắt giá toàn web, hoặc sản phẩm bị ẩn giá riêng: "Liên hệ để biết giá"
 */
export function PriceTag({ product, className = "" }: PriceTagProps) {
  const { showPrices } = useSiteSettings();
  const price = canShowPrice(product, showPrices) ? displayPrice(product) : null;
  return (
    <span className={`font-semibold ${price ? "text-on-surface" : "text-secondary"} ${className}`}>
      {price ?? "Liên hệ để biết giá"}
    </span>
  );
}
