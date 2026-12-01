/**
 * Lưu ảnh admin upload lên ổ đĩa VPS (không dùng Supabase Storage — bộ Supabase dùng chung nhiều khách).
 *
 * - Thư mục: UPLOAD_DIR (mặc định ../uploads cạnh thư mục web → /www/wwwroot/miratylia/uploads trên VPS)
 * - Mọi ảnh được xoay đúng chiều (EXIF), thu nhỏ tối đa 1600px, bỏ metadata (GPS...) và nén WebP.
 * - URL công khai: /uploads/<thư mục>/<tên ngẫu nhiên>.webp — phục vụ bởi app/uploads/[...path]/route.ts
 */
import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OutputInfo } from "sharp";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "..", "uploads"));
export const UPLOAD_URL_PREFIX = "/uploads/";
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 1600;

/** "products/p01" → hợp lệ; chặn "..", ký tự lạ. */
function safeFolder(folder: string) {
  if (!/^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i.test(folder)) throw new Error("Thư mục ảnh không hợp lệ");
  return folder;
}

/** Đường dẫn file trên đĩa từ URL /uploads/...; null nếu URL không thuộc thư mục upload (vd /mock/...). */
export function uploadPathFromUrl(url: string): string | null {
  if (!url.startsWith(UPLOAD_URL_PREFIX)) return null;
  const rel = url.slice(UPLOAD_URL_PREFIX.length);
  const full = path.resolve(UPLOAD_DIR, rel);
  return full.startsWith(UPLOAD_DIR + path.sep) ? full : null;
}

export class UploadError extends Error {}

/** Nhận file ảnh gốc → lưu bản WebP đã tối ưu → trả URL công khai. */
export async function saveImage(file: File, folder: string): Promise<{ url: string; width: number; height: number }> {
  if (!(file instanceof File) || file.size === 0) throw new UploadError("Chưa chọn ảnh");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Ảnh quá lớn (tối đa 15MB)");

  const input = Buffer.from(await file.arrayBuffer());
  let output: { data: Buffer; info: OutputInfo };
  try {
    output = await sharp(input, { failOn: "error", limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new UploadError("File không phải ảnh hợp lệ (hỗ trợ JPG, PNG, WebP, HEIC)");
  }

  const dir = path.join(UPLOAD_DIR, safeFolder(folder));
  await mkdir(dir, { recursive: true });
  const name = `${randomBytes(9).toString("base64url")}.webp`;
  await writeFile(path.join(dir, name), output.data);
  return { url: `${UPLOAD_URL_PREFIX}${folder}/${name}`, width: output.info.width, height: output.info.height };
}

/** Xóa file ảnh nếu nó nằm trong thư mục upload (ảnh mẫu /mock/... thì bỏ qua). Không báo lỗi nếu file đã mất. */
export async function deleteUploadedImage(url: string) {
  const file = uploadPathFromUrl(url);
  if (!file) return;
  await unlink(file).catch(() => {});
}
