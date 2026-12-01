"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageCircle, SlidersHorizontal, X } from "lucide-react";
import type { PriceRange } from "@/lib/content/schema";
import { minPrice } from "@/lib/format";
import { canShowPrice } from "@/lib/product";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import type { Product } from "@/types/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { ZaloButton } from "@/components/zalo/ZaloButton";

type SortId = "noi-bat" | "moi-nhat" | "gia-tang" | "gia-giam";

const SORTS: { id: SortId; label: string; needsPrice?: boolean }[] = [
  { id: "noi-bat", label: "Nổi bật" },
  { id: "moi-nhat", label: "Mới nhất" },
  { id: "gia-tang", label: "Giá tăng dần", needsPrice: true },
  { id: "gia-giam", label: "Giá giảm dần", needsPrice: true },
];

type CategoryBrowserProps = {
  categoryName: string;
  products: Product[];
  priceRanges: PriceRange[];
};

/**
 * Danh sách sản phẩm của một danh mục + lọc theo giá + sắp xếp (quyết định giai đoạn 2: chỉ lọc theo giá).
 * - Lọc theo giá thấp nhất của sản phẩm; sản phẩm "Liên hệ" không có giá nên chỉ hiện khi không lọc giá.
 * - Khi admin tắt giá toàn web: ẩn bộ lọc giá và các kiểu sắp xếp theo giá.
 * - Trạng thái lọc được ghi lên URL (?gia=...&sap-xep=...) để chia sẻ / quay lại không mất.
 */
export function CategoryBrowser({ categoryName, products, priceRanges }: CategoryBrowserProps) {
  const pricesOn = useSiteSettings().showPrices;
  const [rangeId, setRangeId] = useState<string | null>(null);
  const [sort, setSort] = useState<SortId>("noi-bat");

  // Đọc bộ lọc từ URL khi vào trang.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gia = params.get("gia");
    const sx = params.get("sap-xep") as SortId | null;
    /* eslint-disable react-hooks/set-state-in-effect -- đồng bộ một lần từ URL sau khi hydrate */
    if (pricesOn && gia && priceRanges.some((r) => r.id === gia)) setRangeId(gia);
    if (sx && SORTS.some((s) => s.id === sx && (pricesOn || !s.needsPrice))) setSort(sx);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [priceRanges, pricesOn]);

  // Ghi bộ lọc lên URL (không tạo thêm lịch sử trình duyệt).
  useEffect(() => {
    const url = new URL(window.location.href);
    if (rangeId) url.searchParams.set("gia", rangeId);
    else url.searchParams.delete("gia");
    if (sort !== "noi-bat") url.searchParams.set("sap-xep", sort);
    else url.searchParams.delete("sap-xep");
    window.history.replaceState(window.history.state, "", url);
  }, [rangeId, sort]);

  const range = priceRanges.find((r) => r.id === rangeId) ?? null;

  const visible = useMemo(() => {
    /** Sản phẩm bị ẩn giá riêng coi như "Liên hệ" (không lộ giá qua bộ lọc / sắp xếp). */
    const priceOf = (p: Product) => (canShowPrice(p, pricesOn) ? minPrice(p) : null);
    let list = products;
    if (range) {
      list = list.filter((p) => {
        const price = priceOf(p);
        if (price === null) return false;
        return (range.min === undefined || price >= range.min) && (range.max === undefined || price < range.max);
      });
    }
    const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
      const pa = priceOf(a);
      const pb = priceOf(b);
      if (pa === null) return 1; // sản phẩm "Liên hệ" luôn ở cuối
      if (pb === null) return -1;
      return (pa - pb) * dir;
    };
    const sorted = [...list];
    if (sort === "gia-tang") sorted.sort(byPrice(1));
    else if (sort === "gia-giam") sorted.sort(byPrice(-1));
    else if (sort === "moi-nhat") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    return sorted;
  }, [products, range, sort, pricesOn]);

  const chipBase =
    "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-body-sm font-medium transition-all duration-200";

  return (
    <div className="flex flex-col gap-8">
      {/* Thanh lọc & sắp xếp */}
      <div className="flex flex-col gap-4 rounded-2xl bg-surface-container-lowest/80 p-4 shadow-soft backdrop-blur-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        {pricesOn ? (
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="flex items-center gap-2 text-label-uppercase text-secondary uppercase">
              <SlidersHorizontal className="size-4" aria-hidden />
              Mức giá
            </span>
            <div
              role="group"
              aria-label="Lọc theo mức giá"
              className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
            >
              <button
                type="button"
                aria-pressed={rangeId === null}
                onClick={() => setRangeId(null)}
                className={`${chipBase} ${
                  rangeId === null ? "bg-primary text-on-primary shadow-sm" : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                }`}
              >
                Tất cả
              </button>
              {priceRanges.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={rangeId === r.id}
                  onClick={() => setRangeId(rangeId === r.id ? null : r.id)}
                  className={`${chipBase} ${
                    rangeId === r.id ? "bg-primary text-on-primary shadow-sm" : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-body-sm text-on-surface-variant">Liên hệ Zalo để nhận báo giá từng sản phẩm.</p>
        )}

        <div className="flex items-center justify-between gap-4 lg:justify-end">
          <p className="text-body-sm text-on-surface-variant" aria-live="polite">
            <strong className="font-semibold text-on-surface">{visible.length}</strong> sản phẩm
          </p>
          <label className="flex items-center gap-2 text-body-sm text-on-surface-variant">
            <span className="hidden sm:inline">Sắp xếp:</span>
            <select
              aria-label="Sắp xếp sản phẩm"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="min-h-10 cursor-pointer rounded-lg border border-charcoal/15 bg-surface-container-lowest px-3 text-body-sm text-on-surface focus:border-primary"
            >
              {SORTS.filter((s) => pricesOn || !s.needsPrice).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {range && (
        <div className="-mt-4 flex flex-wrap items-center gap-2 text-body-sm">
          <span className="text-on-surface-variant">Đang lọc:</span>
          <button
            type="button"
            onClick={() => setRangeId(null)}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-primary/30 bg-blush/60 px-3 text-bronze-deep"
          >
            {range.label}
            <X className="size-3.5" aria-label="Bỏ lọc" />
          </button>
        </div>
      )}

      <h2 className="sr-only">Danh sách sản phẩm</h2>
      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <li
              key={p.id}
              className="animate-[card-in_0.6s_cubic-bezier(0.16,1,0.3,1)_both]"
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
            >
              <ProductCard product={p} showBadge={false} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest px-6 py-14 text-center shadow-soft">
          <p className="font-serif text-headline-sm">Chưa có sản phẩm trong mức giá này</p>
          <p className="max-w-md text-body-sm text-on-surface-variant">
            Hãy thử mức giá khác, hoặc nhắn Zalo để cửa hàng gợi ý {categoryName.toLowerCase()} phù hợp ngân sách của bạn.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRangeId(null)}
              className="min-h-11 rounded-lg border border-charcoal/20 px-5 text-label-button hover:border-primary hover:text-primary"
            >
              Xem tất cả
            </button>
            <ZaloButton
              context={{ type: "category", categoryName }}
              className="inline-flex min-h-11 items-center gap-2 rounded-zalo bg-zalo px-5 text-label-button text-white hover:bg-zalo-hover"
            >
              <MessageCircle className="size-[18px]" aria-hidden />
              Nhờ tư vấn qua Zalo
            </ZaloButton>
          </div>
        </div>
      )}
    </div>
  );
}
