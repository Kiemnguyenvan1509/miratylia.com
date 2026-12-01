import { categories } from "@/config/site";
import { defaultVariant } from "@/lib/product";
import type { FreshFlowerAttributes, PerfumeAttributes, Product, SoapFlowerAttributes } from "@/types/catalog";

/** Dòng mô tả ngắn phía trên tên sản phẩm, ví dụ "EDP 75ml · Diptyque", "Hồng · Hộp nhung". */
export function productMeta(product: Product): string {
  const variant = defaultVariant(product)?.name;
  switch (product.category) {
    case "nuoc-hoa": {
      const a = product.attributes as PerfumeAttributes;
      return [[a.concentration, variant].filter(Boolean).join(" "), product.brand].filter(Boolean).join(" · ");
    }
    case "hoa-tuoi": {
      const a = product.attributes as FreshFlowerAttributes;
      return [a.flowerType, variant].filter(Boolean).join(" · ");
    }
    case "hoa-sap": {
      const a = product.attributes as SoapFlowerAttributes;
      return [a.style ? `Dạng ${a.style.toLowerCase()}` : undefined, variant].filter(Boolean).join(" · ");
    }
  }
}

export function categoryName(product: Product) {
  return categories[product.category].name;
}
