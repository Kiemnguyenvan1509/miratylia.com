import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BLOG_PATH, POST_CATEGORY_SLUGS, POSTS_PER_PAGE, postCategories, postCategoryHref, type PostCategory } from "@/config/blog";
import { getPostSummaries } from "@/lib/blog";
import { Container } from "@/components/ui/Container";
import { PostCard } from "./PostCard";

/** Hàng nút lọc chuyên mục (link thật → mỗi chuyên mục có URL riêng cho Google). */
export function CategoryNav({ active }: { active?: PostCategory }) {
  const items = [
    { href: BLOG_PATH, label: "Tất cả", current: !active },
    ...POST_CATEGORY_SLUGS.map((c) => ({ href: postCategoryHref(c), label: postCategories[c].name, current: active === c })),
  ];
  return (
    <nav aria-label="Chuyên mục cẩm nang" className="-mx-margin-mobile overflow-x-auto px-margin-mobile lg:mx-0 lg:px-0">
      <ul className="flex w-max gap-2 pb-1">
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={it.current ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-5 text-body-sm font-medium transition-colors ${
                it.current
                  ? "bg-charcoal text-canvas"
                  : "bg-surface-container-lowest text-on-surface-variant shadow-sm hover:text-primary"
              }`}
            >
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function pageHref(base: string, page: number) {
  return page <= 1 ? base : `${base}?trang=${page}`;
}

/** Lưới bài viết có phân trang (?trang=2). */
export async function PostGrid({ category, page: rawPage }: { category?: PostCategory; page: number }) {
  const posts = await getPostSummaries(category);
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const page = Math.min(Math.max(1, rawPage), totalPages);
  const items = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const base = category ? postCategoryHref(category) : BLOG_PATH;

  return (
    <section aria-label="Danh sách bài viết" className="pb-16 lg:pb-24">
      <Container className="flex flex-col gap-10">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-surface-container-lowest p-10 text-center text-body-lg text-on-surface-variant shadow-soft">
            Bài viết đang được chuẩn bị — mời bạn quay lại sau nhé.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {items.map((p, i) => (
              <li key={p.id}>
                <PostCard post={p} priority={i < 3 && page === 1} />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav aria-label="Phân trang" className="flex items-center justify-center gap-2">
            {page > 1 && (
              <Link href={pageHref(base, page - 1)} className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest shadow-sm hover:text-primary" aria-label="Trang trước">
                <ChevronLeft className="size-5" aria-hidden />
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={pageHref(base, n)}
                aria-current={n === page ? "page" : undefined}
                className={`flex size-11 items-center justify-center rounded-full text-body-sm font-semibold ${
                  n === page ? "bg-charcoal text-canvas" : "bg-surface-container-lowest shadow-sm hover:text-primary"
                }`}
              >
                {n}
              </Link>
            ))}
            {page < totalPages && (
              <Link href={pageHref(base, page + 1)} className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest shadow-sm hover:text-primary" aria-label="Trang sau">
                <ChevronRight className="size-5" aria-hidden />
              </Link>
            )}
          </nav>
        )}
      </Container>
    </section>
  );
}

/** Lấy số trang từ ?trang= (không hợp lệ → 1). */
export const parsePage = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n > 0 ? n : 1;
};

export const GridFallback = () => <div className="min-h-[50svh]" aria-busy="true" />;
