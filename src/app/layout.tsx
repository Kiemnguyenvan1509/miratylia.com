import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import { site } from "@/config/site";
import { NavProgress } from "@/components/ui/NavProgress";
import { pageMetadata } from "@/lib/seo";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  style: ["normal"],
  display: "swap",
});

/**
 * Playfair nghiêng chỉ dùng cho vài câu nhấn (hero, trích dẫn) → tách riêng và KHÔNG preload,
 * để font không chiếm băng thông trên đường găng LCP (A6: tối ưu hiệu năng).
 */
const playfairItalic = Playfair_Display({
  variable: "--font-playfair-italic",
  subsets: ["latin", "vietnamese"],
  style: ["italic"],
  display: "swap",
  preload: false,
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

/**
 * Metadata mặc định (trang nào không khai báo riêng — vd trang 404 — dùng bộ này).
 * Trang khách khai báo riêng qua `pageMetadata()` trong src/lib/seo.ts.
 * Không đặt canonical ở đây (nếu không mọi trang sẽ trỏ canonical về trang chủ).
 */
const defaults = pageMetadata({ absoluteTitle: `${site.name} — Nước hoa, Hoa tươi & Hoa sáp`, description: site.description, path: "/" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Nước hoa, Hoa tươi & Hoa sáp`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: { ...defaults.openGraph, url: undefined },
  twitter: defaults.twitter,
  // Chạy thử bằng IP: không cho Google lập chỉ mục (Zalo/Facebook vẫn đọc được Open Graph).
  ...(site.isPreview ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${playfair.variable} ${playfairItalic.variable} ${montserrat.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        {/* Thanh tiến trình khi chuyển trang (website + trang quản trị) */}
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
