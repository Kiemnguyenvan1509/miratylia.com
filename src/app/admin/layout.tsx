import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị Mira Tylia" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f3ef" };

/** Trang quản trị luôn đọc phiên đăng nhập theo từng request → cho phép chặn khi điều hướng. */
export const instant = false;

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-dvh flex-col bg-[#f6f3ef] text-charcoal">{children}</div>;
}
