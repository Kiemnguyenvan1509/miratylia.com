import "server-only";
import { query } from "@/lib/db";
import { deleteUploadedImage } from "@/lib/uploads";
import type { PostCategory } from "@/config/blog";
import { imageSources, type RichNode } from "@/lib/blog/render";
import type { PostInput } from "@/lib/blog/schema";
import { slugify } from "./product-schema";
import { TRASH_DAYS } from "./products";

export type AdminPostRow = {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  coverUrl: string | null;
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

const ROW_SQL = `
  select id, title, slug, category, cover_url as "coverUrl", status,
         to_jsonb(published_at) #>> '{}' as "publishedAt", to_jsonb(updated_at) #>> '{}' as "updatedAt",
         to_jsonb(deleted_at) #>> '{}' as "deletedAt"
  from posts`;

export async function listPosts(): Promise<AdminPostRow[]> {
  return query<AdminPostRow>(
    `${ROW_SQL} where deleted_at is null order by (status = 'draft') desc, coalesce(published_at, updated_at) desc`,
  );
}

export async function listPostTrash(): Promise<AdminPostRow[]> {
  return query<AdminPostRow>(`${ROW_SQL} where deleted_at is not null order by deleted_at desc`);
}

export async function getPostForEdit(id: string): Promise<(PostInput & { id: string }) | null> {
  const [row] = await query<{ p: PostInput & { id: string } }>(
    `select jsonb_build_object(
       'id', id, 'title', title, 'slug', slug, 'category', category, 'excerpt', excerpt,
       'coverUrl', coalesce(cover_url, ''), 'coverAlt', cover_alt, 'content', content, 'status', status,
       'publishedAt', published_at, 'seoTitle', seo_title, 'seoDescription', seo_description,
       'ogImageUrl', coalesce(og_image_url, '')) as p
     from posts where id = $1 and deleted_at is null`,
    [id],
  );
  return row?.p ?? null;
}

async function uniqueSlug(base: string, excludeId?: string) {
  const root = base || "bai-viet";
  const taken = new Set(
    (
      await query<{ slug: string }>(
        "select slug from posts where deleted_at is null and (slug = $1 or slug like $1 || '-%') and id is distinct from $2",
        [root, excludeId ?? null],
      )
    ).map((r) => r.slug),
  );
  let slug = root;
  for (let i = 2; taken.has(slug); i++) slug = `${root}-${i}`;
  return slug;
}

type ImageRow = { coverUrl: string | null; ogImageUrl: string | null; content: RichNode };

/** Mọi ảnh một bài đang dùng: ảnh bìa, ảnh chia sẻ, ảnh trong nội dung. */
const postImageUrls = (r: ImageRow) =>
  [r.coverUrl, r.ogImageUrl, ...imageSources(r.content)].filter((u): u is string => !!u);

/**
 * Xóa file ảnh bài viết trên đĩa nếu không còn bài nào (kể cả bài trong thùng rác) dùng tới.
 * Chỉ đụng tới ảnh tải lên cho bài viết (/uploads/posts/...) — ảnh mẫu /mock và ảnh của mục khác luôn được giữ.
 */
async function deleteUnusedPostImages(candidates: string[]) {
  const urls = [...new Set(candidates)].filter((u) => u.startsWith("/uploads/posts/"));
  if (urls.length === 0) return;
  const stillUsed = new Set(
    (
      await query<{ url: string }>(
        `select distinct u as url from posts, lateral (
           select cover_url union all select og_image_url
           union all select jsonb_path_query(content, '$.**.src') #>> '{}'
         ) s(u) where u = any($1)`,
        [urls],
      )
    ).map((r) => r.url),
  );
  await Promise.all(urls.filter((u) => !stillUsed.has(u)).map((u) => deleteUploadedImage(u)));
}

/** Lưu bài; trả về id, slug và thời điểm đăng (nếu đã đăng). */
export async function savePost(input: PostInput): Promise<{ id: string; slug: string; publishedAt: string | null }> {
  const slug = await uniqueSlug(input.slug || slugify(input.title), input.id);
  // Ảnh trước khi sửa → sau khi lưu, ảnh bị đổi/bỏ được dọn khỏi đĩa (giống sản phẩm).
  const [before] = input.id
    ? await query<ImageRow>(
        `select cover_url as "coverUrl", og_image_url as "ogImageUrl", content from posts where id = $1 and deleted_at is null`,
        [input.id],
      )
    : [];
  const values = [
    input.title, slug, input.category, input.excerpt, input.coverUrl || null, input.coverAlt,
    JSON.stringify(input.content), input.status,
    // Đăng lần đầu → lấy giờ hiện tại; đã có ngày đăng → giữ nguyên.
    input.status === "published" ? (input.publishedAt ?? new Date().toISOString()) : input.publishedAt,
    input.seoTitle, input.seoDescription, input.ogImageUrl || null,
  ];
  const sql = input.id
    ? `update posts set title = $1, slug = $2, category = $3, excerpt = $4, cover_url = $5, cover_alt = $6, content = $7,
         status = $8, published_at = $9, seo_title = $10, seo_description = $11, og_image_url = $12
       where id = $13 and deleted_at is null
       returning id, slug, to_jsonb(published_at) #>> '{}' as "publishedAt"`
    : `insert into posts (title, slug, category, excerpt, cover_url, cover_alt, content, status, published_at,
         seo_title, seo_description, og_image_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       returning id, slug, to_jsonb(published_at) #>> '{}' as "publishedAt"`;
  const [row] = await query<{ id: string; slug: string; publishedAt: string | null }>(sql, input.id ? [...values, input.id] : values);
  if (!row) throw new Error("Bài viết không tồn tại hoặc đã bị xóa");

  if (before) {
    const now = new Set(postImageUrls({ coverUrl: input.coverUrl || null, ogImageUrl: input.ogImageUrl || null, content: input.content }));
    // Dọn ảnh là việc phụ: lỗi khi xóa file không được làm hỏng việc lưu bài.
    await deleteUnusedPostImages(postImageUrls(before).filter((u) => !now.has(u))).catch((err) =>
      console.error("[posts] Không xóa được ảnh cũ:", err),
    );
  }
  return row;
}

export async function movePostToTrash(id: string) {
  await query("update posts set deleted_at = now() where id = $1 and deleted_at is null", [id]);
}

export async function restorePost(id: string) {
  const [p] = await query<{ slug: string }>("select slug from posts where id = $1 and deleted_at is not null", [id]);
  if (!p) return;
  await query("update posts set deleted_at = null, slug = $2 where id = $1", [id, await uniqueSlug(p.slug, id)]);
}

/** Xóa vĩnh viễn (kèm ảnh bìa, ảnh chia sẻ và ảnh trong bài đã upload). */
export async function deletePostsForever(ids: string[]) {
  if (ids.length === 0) return 0;
  const rows = await query<ImageRow>(
    `delete from posts where id = any($1) and deleted_at is not null
     returning cover_url as "coverUrl", og_image_url as "ogImageUrl", content`,
    [ids],
  );
  await deleteUnusedPostImages(rows.flatMap(postImageUrls));
  return rows.length;
}

export async function purgeOldPostTrash() {
  const old = await query<{ id: string }>("select id from posts where deleted_at < now() - make_interval(days => $1)", [TRASH_DAYS]);
  return deletePostsForever(old.map((r) => r.id));
}
