import Image from "next/image";
import Link from "next/link";
import { Clock, MessageCircle } from "lucide-react";
import { BLOG_NAME, BLOG_PATH, postCategories, postCategoryHref } from "@/config/blog";
import type { Post } from "@/lib/blog";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { formatPostDate } from "./format";

/**
 * Thân bài viết: đầu bài, ảnh bìa, nội dung, hộp tư vấn Zalo.
 * Dùng chung cho trang khách (/cam-nang/[slug]) và trang xem trước bản nháp trong admin.
 * `post.html` đã được dựng an toàn từ danh sách trắng (lib/blog/render.ts).
 */
export function PostArticle({ post, showZalo = true }: { post: Post; showZalo?: boolean }) {
  const category = postCategories[post.category];
  return (
    <article>
      <header className="bg-gradient-to-b from-blush/70 via-canvas to-canvas pt-header">
        <Container className="flex max-w-3xl flex-col gap-4 pt-8 pb-8 lg:pt-12">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: BLOG_NAME, href: BLOG_PATH },
              { label: category.name, href: postCategoryHref(post.category) },
            ]}
          />
          <Link
            href={postCategoryHref(post.category)}
            className="w-fit pt-2 text-label-uppercase text-primary uppercase hover:underline"
          >
            {category.name}
          </Link>
          <h1 className="text-headline-lg-mobile text-balance text-on-surface sm:text-[36px] sm:leading-[46px] lg:text-[42px] lg:leading-[52px]">
            {post.title}
          </h1>
          <p className="flex flex-wrap items-center gap-2 text-body-sm text-secondary">
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            <span aria-hidden>·</span>
            <Clock className="size-4" aria-hidden />
            {post.readingMinutes} phút đọc
          </p>
          {post.excerpt && (
            <p className="border-l-2 border-bronze-light pl-4 font-serif text-[19px] leading-relaxed text-on-surface-variant italic">
              {post.excerpt}
            </p>
          )}
        </Container>
      </header>

      {post.coverUrl && (
        <Container className="max-w-5xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-sand/60 shadow-soft">
            <Image
              src={post.coverUrl}
              alt={post.coverAlt || post.title}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="object-cover"
            />
          </div>
        </Container>
      )}

      <Container className="max-w-3xl py-10 lg:py-14">
        <div className="article-content" dangerouslySetInnerHTML={{ __html: post.html }} />

        {showZalo && (
          <aside className="mt-12 flex flex-col gap-4 rounded-2xl bg-blush/60 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="font-serif text-headline-sm text-on-surface">Cần tư vấn thêm?</p>
              <p className="text-body-sm text-on-surface-variant">
                Nhắn Mira Tylia qua Zalo để được gợi ý sản phẩm hợp sở thích và dịp tặng của bạn.
              </p>
            </div>
            <ZaloButton className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-zalo bg-zalo px-6 text-label-button text-white shadow-zalo hover:bg-zalo-hover">
              <MessageCircle className="size-5" aria-hidden />
              Tư vấn qua Zalo
            </ZaloButton>
          </aside>
        )}
      </Container>
    </article>
  );
}
