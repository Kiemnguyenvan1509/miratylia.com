import type { FreshFlowerAttributes, PerfumeAttributes, Product, SoapFlowerAttributes } from "@/types/catalog";

/** Bảng thông số theo từng nhóm sản phẩm (thuộc tính riêng — giai đoạn 6). */
export function productSpecs(product: Product): { label: string; value: string }[] {
  const rows: { label: string; value?: string }[] = [];
  if (product.brand) rows.push({ label: "Thương hiệu", value: product.brand });
  switch (product.category) {
    case "nuoc-hoa": {
      const a = product.attributes as PerfumeAttributes;
      rows.push(
        { label: "Nồng độ", value: a.concentration },
        { label: "Nhóm hương", value: a.scentFamily },
        { label: "Giới tính", value: a.gender },
      );
      break;
    }
    case "hoa-tuoi": {
      const a = product.attributes as FreshFlowerAttributes;
      rows.push({ label: "Loại hoa", value: a.flowerType }, { label: "Màu chủ đạo", value: a.color });
      break;
    }
    case "hoa-sap": {
      const a = product.attributes as SoapFlowerAttributes;
      rows.push({ label: "Kiểu dáng", value: a.style });
      break;
    }
  }
  const variants = product.variants.map((v) => v.name).join(" · ");
  if (variants) rows.push({ label: product.category === "nuoc-hoa" ? "Dung tích" : "Quy cách", value: variants });
  return rows.filter((r): r is { label: string; value: string } => Boolean(r.value));
}

export function variantLabel(product: Product) {
  return product.category === "nuoc-hoa" ? "Dung tích" : "Phiên bản";
}
