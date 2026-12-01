/**
 * Ảnh xem trước khi chia sẻ link sản phẩm (Zalo, Facebook, Messenger…): GET /og/san-pham/<slug>.jpg?v=<mã>
 *
 * - Lấy ĐÚNG ảnh đại diện (ảnh đầu tiên) của sản phẩm trong database — ảnh admin upload (/uploads) hoặc ảnh mẫu (/mock).
 * - Trả JPEG 1200×630 (tỉ lệ 1.91:1 chuẩn Open Graph): ảnh giữ nguyên, không cắt, đặt giữa nền kem thương hiệu.
 *   JPEG vì mọi nền tảng đều đọc được (ảnh upload lưu WebP — không chắc Zalo hiển thị được).
 * - Ảnh trên website không bị thay đổi.
 * - Chỉ sản phẩm đang hiển thị; sản phẩm ẩn/không tồn tại → 404. Sản phẩm không có ảnh → chuyển sang ảnh thương hiệu.
 * - Có cache (tag "catalog"): admin đổi ảnh → `v` trong URL đổi → nền tảng tải ảnh mới.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG, getProductBySlug } from "@/lib/catalog";
import { uploadPathFromUrl } from "@/lib/uploads";

const WIDTH = 1200;
const HEIGHT = 630;
const BACKGROUND = "#faf7f2"; // --color-canvas (nền kem của website)

/** Đọc file ảnh nguồn từ đĩa (không gọi mạng → không bị lợi dụng để tải URL tùy ý). */
async function readSource(url: string): Promise<Buffer | null> {
  const uploaded = uploadPathFromUrl(url);
  if (uploaded) return readFile(uploaded).catch(() => null);
  if (url.startsWith("/mock/") && !url.includes("..")) {
    return readFile(path.join(process.cwd(), "public", url)).catch(() => null);
  }
  return null;
}

async function renderOgImage(sourceUrl: string): Promise<Uint8Array | null> {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOG_TAG);
  const input = await readSource(sourceUrl);
  if (!input) return null;
  const jpeg = await sharp(input, { failOn: "none" })
    .rotate()
    .resize(WIDTH, HEIGHT, { fit: "contain", background: BACKGROUND })
    .flatten({ background: BACKGROUND })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return new Uint8Array(jpeg);
}

export async function GET(request: Request, ctx: RouteContext<"/og/san-pham/[slug]">) {
  const { slug: file } = await ctx.params;
  const slug = file.replace(/\.jpe?g$/i, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return new Response("Not found", { status: 404 });

  let product;
  try {
    product = await getProductBySlug(slug);
  } catch {
    return new Response("Service unavailable", { status: 503 });
  }
  if (!product) return new Response("Not found", { status: 404 });

  const main = product.images[0]?.url;
  const jpeg = main ? await renderOgImage(main).catch(() => null) : null;
  if (!jpeg) return Response.redirect(new URL("/opengraph-image.png", request.url), 302);

  return new Response(jpeg as BodyInit, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(jpeg.byteLength),
      // URL có ?v=<mã ảnh> nên cache lâu được; vẫn để 1 ngày phòng khi gọi không kèm v.
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
