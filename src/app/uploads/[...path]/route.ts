/**
 * Phục vụ ảnh admin upload: GET /uploads/<thư mục>/<tên>.webp → đọc từ UPLOAD_DIR.
 * Tên file là chuỗi ngẫu nhiên, không bao giờ ghi đè → cache lâu dài (immutable).
 * next/image tối ưu được ảnh này như ảnh trong public/ (gọi nội bộ vào route này).
 */
import { readFile } from "node:fs/promises";
import { uploadPathFromUrl } from "@/lib/uploads";

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path } = await ctx.params;
  const url = `/uploads/${path.join("/")}`;
  const file = uploadPathFromUrl(url);
  const type = TYPES[url.split(".").pop()?.toLowerCase() ?? ""];
  if (!file || !type) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
