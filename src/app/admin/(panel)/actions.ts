"use server";

/**
 * Server Action của trang quản trị. MỌI hàm đều gọi requireAdmin() đầu tiên
 * (Server Action là endpoint công khai — không dựa vào việc trang đã kiểm tra đăng nhập).
 */
import { revalidatePath, updateTag } from "next/cache";
import { after } from "next/server";
import { headers } from "next/headers";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { CATALOG_TAG } from "@/lib/catalog";
import { CONTENT_TAG } from "@/lib/content";
import { SETTINGS_SCHEMAS, type SettingsKey } from "@/lib/content/schema";
import { saveImage, UploadError } from "@/lib/uploads";
import { productInputSchema, toFieldErrors, type ActionResult } from "@/lib/admin/product-schema";
import { collectionInputSchema } from "@/lib/admin/collection-schema";
import * as products from "@/lib/admin/products";
import * as collections from "@/lib/admin/collections";
import * as posts from "@/lib/admin/posts";
import { postInputSchema } from "@/lib/blog/schema";
import { BLOG_TAG } from "@/lib/blog";
import { BLOG_PATH } from "@/config/blog";

/**
 * Sau mọi thay đổi sản phẩm / bộ sưu tập:
 * - updateTag: dữ liệu (danh sách sản phẩm, bộ sưu tập) đọc lại ngay.
 * - revalidatePath: dựng lại trang chi tiết sản phẩm — kể cả trang đã lưu ở trạng thái "không tìm thấy"
 *   (vd sản phẩm từng bị ẩn / nằm thùng rác rồi được khôi phục).
 */
function refreshCatalog() {
  updateTag(CATALOG_TAG);
  revalidatePath("/san-pham/[slug]", "page");
}

function fail(error: unknown, fallback: string): ActionResult<never> {
  console.error("[admin]", error);
  return { ok: false, error: error instanceof Error && error.message.length < 200 ? error.message : fallback };
}

// ---------------------------------------------------------------------------
// Ảnh
// ---------------------------------------------------------------------------
const FOLDERS = new Set(["products", "collections", "content", "posts"]);

export async function uploadImageAction(formData: FormData): Promise<ActionResult<{ url: string }>> {
  await requireAdmin();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "content");
  if (!FOLDERS.has(folder)) return { ok: false, error: "Thư mục không hợp lệ" };
  if (!(file instanceof File)) return { ok: false, error: "Chưa chọn ảnh" };
  try {
    const { url } = await saveImage(file, folder);
    return { ok: true, data: { url } };
  } catch (err) {
    if (err instanceof UploadError) return { ok: false, error: err.message };
    return fail(err, "Không lưu được ảnh, thử lại sau");
  }
}

// ---------------------------------------------------------------------------
// Sản phẩm
// ---------------------------------------------------------------------------

/**
 * Mở trước trang sản phẩm ngay sau khi lưu (chạy nền, không làm chậm admin).
 * Đường dẫn chưa có lúc build: lượt truy cập ĐẦU TIÊN chỉ nhận khung trang tạm; lượt này "mồi" để
 * khách và Google luôn nhận trang đầy đủ (tiêu đề, mô tả đúng).
 */
async function warmProductPage(slug: string) {
  const h = await headers();
  const host = h.get("host");
  if (!host) return;
  const url = `${h.get("x-forwarded-proto") === "https" ? "https" : "http"}://${host}/san-pham/${slug}`;
  after(async () => {
    await new Promise((r) => setTimeout(r, 500));
    // 2 lượt: lượt đầu kích hoạt dựng lại, lượt sau đảm bảo bản mới đã vào cache.
    for (let i = 0; i < 2; i++) {
      await fetch(url, { headers: { "user-agent": "MiraTylia-warmup" } }).catch(() => {});
      await new Promise((r) => setTimeout(r, 300));
    }
  });
}

// ---------------------------------------------------------------------------
export async function saveProductAction(input: unknown): Promise<ActionResult<{ id: string; slug: string }>> {
  await requireAdmin();
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Vui lòng kiểm tra lại các ô được đánh dấu", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  try {
    const saved = await products.saveProduct(parsed.data);
    refreshCatalog();
    await warmProductPage(saved.slug);
    return { ok: true, data: saved, message: parsed.data.id ? "Đã lưu thay đổi" : "Đã thêm sản phẩm" };
  } catch (err) {
    return fail(err, "Không lưu được sản phẩm");
  }
}

export async function setProductFlagsAction(id: string, flags: { isVisible?: boolean; isFeatured?: boolean }): Promise<ActionResult> {
  await requireAdmin();
  await products.setProductFlags(String(id), {
    isVisible: typeof flags.isVisible === "boolean" ? flags.isVisible : undefined,
    isFeatured: typeof flags.isFeatured === "boolean" ? flags.isFeatured : undefined,
  });
  refreshCatalog();
  return { ok: true };
}

export async function trashProductAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await products.moveToTrash(String(id));
  refreshCatalog();
  return { ok: true, message: `Đã chuyển vào thùng rác (tự xóa hẳn sau ${products.TRASH_DAYS} ngày)` };
}

export async function restoreProductAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await products.restoreFromTrash(String(id));
  refreshCatalog();
  return { ok: true, message: "Đã khôi phục sản phẩm" };
}

export async function deleteForeverAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  const n = await products.deleteForever(ids.map(String));
  refreshCatalog();
  return { ok: true, message: `Đã xóa vĩnh viễn ${n} sản phẩm` };
}

// ---------------------------------------------------------------------------
// Bộ sưu tập
// ---------------------------------------------------------------------------
export async function saveCollectionAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = collectionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Vui lòng kiểm tra lại các ô được đánh dấu", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  try {
    const id = await collections.saveCollection(parsed.data);
    refreshCatalog();
    return { ok: true, data: { id }, message: "Đã lưu bộ sưu tập" };
  } catch (err) {
    return fail(err, "Không lưu được bộ sưu tập");
  }
}

export async function deleteCollectionAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await collections.deleteCollection(String(id));
  refreshCatalog();
  return { ok: true, message: "Đã xóa bộ sưu tập" };
}

export async function reorderCollectionsAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  await collections.reorderCollections(ids.map(String));
  refreshCatalog();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Cẩm nang (bài viết)
// ---------------------------------------------------------------------------
function refreshBlog() {
  updateTag(BLOG_TAG);
  revalidatePath(`${BLOG_PATH}/[slug]`, "page");
}

/** Mồi trang bài viết vừa lưu (giống warmProductPage). */
async function warmPostPage(slug: string) {
  const h = await headers();
  const host = h.get("host");
  if (!host) return;
  const url = `${h.get("x-forwarded-proto") === "https" ? "https" : "http"}://${host}${BLOG_PATH}/${slug}`;
  after(async () => {
    await new Promise((r) => setTimeout(r, 500));
    for (let i = 0; i < 2; i++) {
      await fetch(url, { headers: { "user-agent": "MiraTylia-warmup" } }).catch(() => {});
      await new Promise((r) => setTimeout(r, 300));
    }
  });
}

export async function savePostAction(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string; publishedAt: string | null }>> {
  await requireAdmin();
  // Kiểm tra dữ liệu cũng nằm trong try: lỗi bất ngờ khi đọc dữ liệu gửi lên → trả lỗi rõ ràng cho form
  // (không ném lỗi ra ngoài — trình duyệt chỉ nhận được lỗi chung chung).
  try {
    const parsed = postInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Vui lòng kiểm tra lại các ô được đánh dấu", fieldErrors: toFieldErrors(parsed.error.issues) };
    }
    const saved = await posts.savePost(parsed.data);
    refreshBlog();
    if (parsed.data.status === "published") await warmPostPage(saved.slug);
    const message =
      parsed.data.status === "published" ? "Đã lưu — bài đang hiện trên website" : "Đã lưu nháp (khách chưa thấy bài này)";
    return { ok: true, data: saved, message };
  } catch (err) {
    return fail(err, "Không lưu được bài viết");
  }
}

export async function trashPostAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await posts.movePostToTrash(String(id));
  refreshBlog();
  return { ok: true, message: `Đã chuyển vào thùng rác (tự xóa hẳn sau ${products.TRASH_DAYS} ngày)` };
}

export async function restorePostAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await posts.restorePost(String(id));
  refreshBlog();
  return { ok: true, message: "Đã khôi phục bài viết" };
}

export async function deletePostsForeverAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  const n = await posts.deletePostsForever(ids.map(String));
  refreshBlog();
  return { ok: true, message: `Đã xóa vĩnh viễn ${n} bài viết` };
}

// ---------------------------------------------------------------------------
// Nội dung & cài đặt (bảng settings)
// ---------------------------------------------------------------------------
export async function saveSettingsAction(entries: Partial<Record<SettingsKey, unknown>>): Promise<ActionResult> {
  await requireAdmin();
  const fieldErrors: Record<string, string> = {};
  const valid: [SettingsKey, unknown][] = [];
  for (const [key, value] of Object.entries(entries ?? {})) {
    if (!(key in SETTINGS_SCHEMAS)) return { ok: false, error: `Cài đặt không hợp lệ: ${key}` };
    const parsed = SETTINGS_SCHEMAS[key as SettingsKey].safeParse(value);
    if (!parsed.success) {
      for (const [path, msg] of Object.entries(toFieldErrors(parsed.error.issues))) {
        fieldErrors[path ? `${key}.${path}` : key] = msg;
      }
    } else valid.push([key as SettingsKey, parsed.data]);
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Vui lòng kiểm tra lại các ô được đánh dấu", fieldErrors };
  }
  for (const [key, value] of valid) {
    await query(
      `insert into settings (key, value) values ($1, $2)
       on conflict (key) do update set value = excluded.value`,
      [key, JSON.stringify(value)],
    );
  }
  updateTag(CONTENT_TAG);
  return { ok: true, message: "Đã lưu — website đã cập nhật" };
}
