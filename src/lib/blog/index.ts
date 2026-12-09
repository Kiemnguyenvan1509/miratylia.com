/**
 * Đọc bài viết Cẩm nang cho website khách. Chỉ chạy phía server.
 * Mọi bài đã đăng (vài chục → vài trăm bài) được đọc bằng MỘT câu SQL rồi cache (tag "blog");
 * Server Action của admin gọi updateTag(BLOG_TAG) để website cập nhật ngay sau khi lưu bài.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PostCategory } from "@/config/blog";
import { query } from "@/lib/db";
import { plainText, readingMinutes, renderPostHtml, type RichNode } from "./render";

export const BLOG_TAG = "blog";

/** Thông tin bài cho thẻ danh sách / tìm kiếm (không kèm nội dung). */
export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
};

export type Post = PostSummary & {
  html: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
};

type Row = Omit<Post, "html" | "readingMinutes" | "excerpt"> & { excerpt: string; content: RichNode };

/** Đoạn tóm tắt: admin không nhập → lấy ~200 ký tự đầu của bài. */
function autoExcerpt(content: RichNode, max = 200) {
  const text = plainText(content).replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max)}…`;
}

function toPost(row: Row): Post {
  const { content, ...rest } = row;
  return {
    ...rest,
    excerpt: row.excerpt || autoExcerpt(content),
    html: renderPostHtml(content),
    readingMinutes: readingMinutes(content),
  };
}

const POST_COLUMNS = `
  id, title, slug, category, excerpt, cover_url as "coverUrl", cover_alt as "coverAlt", content,
  to_jsonb(published_at) #>> '{}' as "publishedAt", to_jsonb(updated_at) #>> '{}' as "updatedAt",
  seo_title as "seoTitle", seo_description as "seoDescription", og_image_url as "ogImageUrl"`;

async function loadPublishedPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(BLOG_TAG);
  const rows = await query<Row>(
    `select ${POST_COLUMNS} from posts where status = 'published' and deleted_at is null and published_at <= now()
     order by published_at desc, id`,
  );
  return rows.map(toPost);
}

/** Bỏ nội dung và các ô SEO → dữ liệu gọn cho thẻ bài viết (gửi xuống trình duyệt ở trang tìm kiếm). */
const summary = (p: Post): PostSummary => ({
  id: p.id, title: p.title, slug: p.slug, category: p.category, excerpt: p.excerpt, coverUrl: p.coverUrl,
  coverAlt: p.coverAlt, publishedAt: p.publishedAt, updatedAt: p.updatedAt, readingMinutes: p.readingMinutes,
});

export async function getPostSummaries(category?: PostCategory): Promise<PostSummary[]> {
  const posts = await loadPublishedPosts();
  return (category ? posts.filter((p) => p.category === category) : posts).map(summary);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return (await loadPublishedPosts()).find((p) => p.slug === slug) ?? null;
}

export async function getAllPostSlugs(): Promise<string[]> {
  return (await loadPublishedPosts()).map((p) => p.slug);
}

/** Bài liên quan: cùng chuyên mục trước, thêm bài mới nhất khác chuyên mục cho đủ. */
export async function getRelatedPosts(post: Post, limit = 3): Promise<PostSummary[]> {
  const others = (await loadPublishedPosts()).filter((p) => p.id !== post.id);
  const same = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...same, ...rest].slice(0, limit).map(summary);
}

/**
 * Xem trước một bài (kể cả nháp) cho admin — đọc thẳng database, không qua cache.
 * Trang gọi hàm này PHẢI kiểm tra đăng nhập admin trước.
 */
export async function getPostForPreview(id: string): Promise<{ post: Post; status: "draft" | "published" } | null> {
  const [row] = await query<Row & { status: "draft" | "published" }>(
    `select ${POST_COLUMNS}, status from posts where id = $1 and deleted_at is null`,
    [id],
  );
  if (!row) return null;
  const { status, ...rest } = row;
  // Bản nháp chưa có ngày đăng → hiển thị ngày hôm nay.
  return { post: toPost({ ...rest, publishedAt: rest.publishedAt ?? new Date().toISOString() }), status };
}
