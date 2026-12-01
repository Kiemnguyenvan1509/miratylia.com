import { contact } from "@/config/site";
import { displayPrice } from "@/lib/format";
import type { Product } from "@/types/catalog";

type PriceTagProps = { product: Pick<Product, "variants">; className?: string };

/**
 * Hiển thị giá theo quy tắc giai đoạn 6:
 * - 1 phiên bản: "1.850.000₫"; nhiều mức giá: "Từ 1.200.000₫"
 * - Không có giá hoặc admin tắt giá toàn web: "Liên hệ để biết giá"
 */
export function PriceTag({ product, className = "" }: PriceTagProps) {
  const price = contact.showPrices ? displayPrice(product) : null;
  return (
    <span className={`font-semibold ${price ? "text-on-surface" : "text-secondary"} ${className}`}>
      {price ?? "Liên hệ để biết giá"}
    </span>
  );
}
