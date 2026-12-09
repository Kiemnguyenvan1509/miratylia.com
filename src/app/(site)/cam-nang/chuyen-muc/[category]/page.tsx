import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BLOG_NAME, BLOG_PATH, POST_CATEGORY_SLUGS, postCategories, postCategoryHref, type PostCategory } from "@/config/blog";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CategoryNav, GridFallback, PostGrid, parsePage } from "@/components/blog/BlogIndex";

const isCategory = (v: string): v is PostCategory => (POST_CATEGORY_SLUGS as string[]).includes(v);

export function generateStaticParams() {
  return POST_CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/cam-nang/chuyen-muc/[category]">): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  const c = postCategories[category];
  return pageMetadata({ title: `${BLOG_NAME} ${c.name.toLowerCase()}`, description: c.description, path: postCategoryHref(category) });
}

/**
 * Đọc `params` BÊN TRONG <Suspense> (Next 16 + Cache Components + Partial Prefetching, giống trang sản phẩm/bài viết).
 * Đọc ở ngoài thì lúc Next dựng sẵn khung trang cho đường dẫn chưa biết (vd /chuyen-muc/abc do bot gõ bừa)
 * sẽ báo lỗi "uncached or runtime data during prerendering" trong log.
 */
export default function BlogCategoryPage(props: PageProps<"/cam-nang/chuyen-muc/[category]">) {
  return (
    <Suspense fallback={<div className="min-h-[80svh] pt-header" aria-busy="true" />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: PageProps<"/cam-nang/chuyen-muc/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const c = postCategories[category];
  return (
    <>
      <section className="bg-gradient-to-b from-blush/70 via-canvas to-canvas pt-header">
        <Container className="flex flex-col gap-4 py-10 lg:py-14">
          <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: BLOG_NAME, href: BLOG_PATH }, { label: c.name }]} />
          <div className="flex items-center gap-2.5 pt-2 text-primary">
            <span className="h-px w-6 bg-current" aria-hidden />
            <span className="text-label-uppercase uppercase">{BLOG_NAME}</span>
          </div>
          <h1 className="max-w-3xl text-display-hero-mobile text-balance text-on-surface lg:text-[48px] lg:leading-[58px]">{c.name}</h1>
          <div aria-hidden className="h-[3.5px] w-20 rounded-full bg-bronze-light" />
          <p className="max-w-2xl text-body-lg text-on-surface-variant">{c.description}</p>
          <div className="pt-2">
            <CategoryNav active={category} />
          </div>
        </Container>
      </section>
      <Suspense fallback={<GridFallback />}>
        <Grid category={category} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Grid({ category, searchParams }: { category: PostCategory; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { trang } = await searchParams;
  return <PostGrid category={category} page={parsePage(trang)} />;
}
