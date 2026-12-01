import { categories } from "@/config/site";
import type { Product } from "@/types/catalog";

/** Chuẩn hóa tiếng Việt để tìm kiếm không dấu: "Hoa Sáp Đỏ" → "hoa sap do". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function haystack(p: Product) {
  const attrs = Object.values(p.attributes ?? {}).filter(Boolean).join(" ");
  const variants = p.variants.map((v) => v.name).join(" ");
  return {
    name: normalize(p.name),
    rest: normalize([p.brand, p.shortDescription, attrs, variants, categories[p.category].name].filter(Boolean).join(" ")),
  };
}

/**
 * Tìm sản phẩm: mọi từ khóa đều phải xuất hiện (trong tên hoặc thông tin khác).
 * Điểm cao hơn khi từ khóa nằm trong tên / ở đầu tên.
 */
export function searchProducts(products: Product[], query: string): Product[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (terms.length === 0) return [];
  const scored: { p: Product; score: number }[] = [];
  for (const p of products) {
    const h = haystack(p);
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (h.name.includes(t)) score += h.name.startsWith(t) ? 6 : 4;
      else if (h.rest.includes(t)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (ok) scored.push({ p, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.p);
}
