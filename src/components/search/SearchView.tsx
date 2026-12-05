"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Search, X } from "lucide-react";
import { categories, type CategorySlug } from "@/config/site";
import { normalize, searchProducts } from "@/lib/search";
import type { Product } from "@/types/catalog";
import { postCategories } from "@/config/blog";
import type { PostSummary } from "@/lib/blog";
import { ProductCard } from "@/components/product/ProductCard";
import { PostCard } from "@/components/blog/PostCard";
import { ZaloButton } from "@/components/zalo/ZaloButton";

const SUGGESTIONS = ["Aqua Celestia", "Wood Sage", "Mẫu đơn", "Cẩm tú cầu", "Hộp hoa sáp", "Hoa cưới"];

type Scope = "all" | CategorySlug;

/** Tìm bài Cẩm nang: mọi từ khóa phải có trong tiêu đề / tóm tắt / chuyên mục; khớp tiêu đề xếp trước. */
function searchPosts(posts: PostSummary[], query: string): PostSummary[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (terms.length === 0) return [];
  return posts
    .map((p) => {
      const title = normalize(p.title);
      const rest = normalize(`${p.excerpt} ${postCategories[p.category].name}`);
      let score = 0;
      for (const t of terms) {
        if (title.includes(t)) score += 3;
        else if (rest.includes(t)) score += 1;
        else return null;
      }
      return { p, score };
    })
    .filter((x): x is { p: PostSummary; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

/**
 * Tìm kiếm sản phẩm phía trình duyệt (dữ liệu nhỏ, ~50 sản phẩm): gõ có dấu hoặc không dấu đều được.
 * Không có kết quả → gợi ý nhắn Zalo kèm từ khóa (bản Stitch "Tìm kiếm — không có kết quả").
 * Từ khóa lưu trên URL (?q=...) để chia sẻ / quay lại.
 */
export function SearchView({ products, posts = [] }: { products: Product[]; posts?: PostSummary[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const dm = params.get("danh-muc") as CategorySlug | null;
    /* eslint-disable react-hooks/set-state-in-effect -- đồng bộ một lần từ URL sau khi hydrate */
    if (q) setQuery(q);
    if (dm && dm in categories) setScope(dm);
    /* eslint-enable react-hooks/set-state-in-effect */
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    if (scope !== "all") url.searchParams.set("danh-muc", scope);
    else url.searchParams.delete("danh-muc");
    window.history.replaceState(window.history.state, "", url);
  }, [query, scope]);

  const pool = useMemo(() => (scope === "all" ? products : products.filter((p) => p.category === scope)), [products, scope]);
  const results = useMemo(() => searchProducts(pool, query), [pool, query]);
  const hasQuery = query.trim().length > 0;
  // Bài viết chỉ tìm khi phạm vi "Tất cả" (bộ lọc còn lại là nhóm sản phẩm).
  const postResults = useMemo(() => (scope === "all" ? searchPosts(posts, query).slice(0, 6) : []), [posts, query, scope]);

  const chip = (active: boolean) =>
    `inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-body-sm font-medium transition-colors ${
      active ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface hover:bg-surface-container-high"
    }`;

  return (
    <div className="flex flex-col gap-8">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          inputRef.current?.blur();
        }}
        className="flex flex-col gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-soft sm:p-6"
      >
        <label htmlFor="tu-khoa" className="sr-only">
          Từ khóa tìm kiếm
        </label>
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-4 size-5 text-outline" aria-hidden />
          <input
            ref={inputRef}
            id="tu-khoa"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tên nước hoa, loại hoa, thương hiệu..."
            autoComplete="off"
            enterKeyHint="search"
            className="min-h-14 w-full rounded-xl border border-charcoal/15 bg-canvas pr-12 pl-12 text-[16px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ khóa"
              className="absolute right-2 flex size-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <X className="size-5" aria-hidden />
            </button>
          )}
        </div>
        <div role="group" aria-label="Phạm vi tìm kiếm" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" aria-pressed={scope === "all"} onClick={() => setScope("all")} className={chip(scope === "all")}>
            Tất cả
          </button>
          {(Object.keys(categories) as CategorySlug[]).map((slug) => (
            <button key={slug} type="button" aria-pressed={scope === slug} onClick={() => setScope(slug)} className={chip(scope === slug)}>
              {categories[slug].name}
            </button>
          ))}
        </div>
      </form>

      {!hasQuery ? (
        <div className="flex flex-col gap-3">
          <span className="text-label-uppercase text-secondary uppercase">Gợi ý tìm kiếm</span>
          <ul className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setQuery(s)}
                  className="inline-flex min-h-10 items-center rounded-full border border-primary/25 bg-blush/40 px-4 text-body-sm text-bronze-deep transition-colors hover:bg-blush"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : results.length > 0 || postResults.length > 0 ? (
        <div className="flex flex-col gap-12">
        {results.length > 0 && (
        <div className="flex flex-col gap-5">
          <h2 className="sr-only">Sản phẩm</h2>
          <p className="text-body-md text-on-surface-variant" aria-live="polite">
            Tìm thấy <strong className="text-on-surface">{results.length}</strong> sản phẩm cho “{query.trim()}”
          </p>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((p, i) => (
              <li key={p.id} className="animate-[card-in_0.5s_cubic-bezier(0.16,1,0.3,1)_both]" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </div>
        )}
        {postResults.length > 0 && (
          <div className="flex flex-col gap-5">
            <h2 className="font-serif text-headline-sm text-on-surface">Bài viết Cẩm nang</h2>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {postResults.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest px-6 py-14 text-center shadow-soft" aria-live="polite">
          <p className="font-serif text-headline-sm">Chưa tìm thấy sản phẩm cho “{query.trim()}”</p>
          <p className="max-w-md text-body-sm text-on-surface-variant">
            Thử từ khóa ngắn hơn hoặc không dấu. Cửa hàng có thể còn mẫu chưa đăng lên website — nhắn Zalo để được tìm giúp.
          </p>
          <ZaloButton
            context={{ type: "search", query: query.trim() }}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-zalo bg-zalo px-6 text-label-button text-white hover:bg-zalo-hover"
          >
            <MessageCircle className="size-5" aria-hidden />
            Nhờ cửa hàng tìm qua Zalo
          </ZaloButton>
        </div>
      )}
    </div>
  );
}
