import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { postCategories, postHref } from "@/config/blog";
import type { PostSummary } from "@/lib/blog";
import { formatPostDate } from "./format";

/** Thẻ bài viết trong danh sách Cẩm nang / bài liên quan / tìm kiếm. */
export function PostCard({ post, priority = false, headingLevel = "h2" }: { post: PostSummary; priority?: boolean; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-sand/60">
        {post.coverUrl && (
          <Image
            src={post.coverUrl}
            alt={post.coverAlt || post.title}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            loading={priority ? "eager" : undefined}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="text-label-uppercase text-primary uppercase">{postCategories[post.category].name}</span>
        <Heading className="font-serif text-headline-sm text-balance text-on-surface">
          {/* Link phủ cả thẻ (after:absolute) — một link duy nhất cho trình đọc màn hình */}
          <Link href={postHref(post.slug)} className="after:absolute after:inset-0 group-hover:text-primary">
            {post.title}
          </Link>
        </Heading>
        <p className="line-clamp-3 text-body-sm text-on-surface-variant">{post.excerpt}</p>
        <p className="mt-auto flex items-center gap-2 pt-1 text-[13px] text-secondary">
          <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
          <span aria-hidden>·</span>
          <Clock className="size-3.5" aria-hidden />
          {post.readingMinutes} phút đọc
        </p>
      </div>
    </article>
  );
}
