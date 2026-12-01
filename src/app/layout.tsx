import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import { site } from "@/config/site";
import { NavProgress } from "@/components/ui/NavProgress";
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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Nước hoa, Hoa tươi & Hoa sáp`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
  },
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
