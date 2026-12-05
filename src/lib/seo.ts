/**
 * Metadata SEO + Open Graph dùng chung cho mọi trang khách.
 *
 * Lý do có file này: Next.js GHI ĐÈ cả khối `openGraph` của layout khi trang khai báo `openGraph` riêng
 * (không gộp) → trang con dễ mất og:type, og:site_name, og:locale, og:url. Hàm `pageMetadata` luôn xuất đủ bộ.
 *
 * Mọi URL tương đối (/nuoc-hoa, /mock/a.jpg) được Next đổi thành URL tuyệt đối theo `metadataBase` (= SITE_URL).
 */
import type { Metadata } from "next";
import { site } from "@/config/site";

export type OgImage = { url: string; width?: number; height?: number; alt?: string; type?: string };

/** Ảnh thương hiệu 1200×630 (src/app/opengraph-image.png) — dùng khi trang không có ảnh riêng. */
export const BRAND_OG_IMAGE: OgImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: `${site.name} — Nước hoa, hoa tươi & hoa sáp`,
  type: "image/png",
};

/** Cắt mô tả về ~160 ký tự (độ dài Google/Zalo hiển thị), không cắt giữa từ. */
export function clampDescription(text: string | undefined | null, max = 160): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 30))}…`;
}

/** Lấy mô tả đầu tiên không rỗng; tất cả rỗng → mô tả thương hiệu. */
export function firstDescription(...candidates: (string | undefined | null)[]) {
  for (const c of candidates) {
    const d = clampDescription(c);
    if (d) return d;
  }
  return site.description;
}

/** Băm ngắn (FNV-1a) — đổi khi ảnh đại diện đổi → Zalo/Facebook coi là ảnh mới, không dùng bản cache cũ. */
function shortHash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

/**
 * Ảnh chia sẻ của sản phẩm: JPEG 1200×630 tạo từ ẢNH ĐẠI DIỆN THẬT (app/og/san-pham/[slug]/route.ts).
 * Sản phẩm chưa có ảnh → ảnh thương hiệu.
 */
export function productOgImage(product: { slug: string; name: string; images: { url: string }[] }): OgImage {
  const main = product.images[0]?.url;
  if (!main) return BRAND_OG_IMAGE;
  return {
    url: `/og/san-pham/${product.slug}.jpg?v=${shortHash(main)}`,
    width: 1200,
    height: 630,
    alt: product.name,
    type: "image/jpeg",
  };
}

export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  image = BRAND_OG_IMAGE,
  robots,
  other,
  article,
}: {
  /** Tiêu đề trang (layout tự thêm " | Mira Tylia"). */
  title?: string;
  /** Tiêu đề đầy đủ, không thêm hậu tố (trang chủ). */
  absoluteTitle?: string;
  description: string;
  /** Đường dẫn trang, vd "/nuoc-hoa" — dùng cho canonical và og:url. */
  path: string;
  image?: OgImage;
  robots?: Metadata["robots"];
  other?: Metadata["other"];
  /** Trang bài viết → og:type "article" kèm ngày đăng / sửa, chuyên mục. */
  article?: { publishedTime: string; modifiedTime?: string; section?: string };
}): Metadata {
  const fullTitle = absoluteTitle ?? `${title} | ${site.name}`;
  const desc = firstDescription(description);
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description: desc,
    alternates: { canonical: path },
    ...(robots ? { robots } : {}),
    openGraph: {
      ...(article ? { type: "article" as const, ...article } : { type: "website" as const }),
      locale: site.locale,
      siteName: site.name,
      url: path,
      title: fullTitle,
      description: desc,
      images: [{ ...image, alt: image.alt || fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [{ url: image.url, alt: image.alt || fullTitle }],
    },
    ...(other ? { other } : {}),
  };
}
