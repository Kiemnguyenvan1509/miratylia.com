import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingZalo } from "@/components/zalo/FloatingZalo";
import { ZaloCopyListener } from "@/components/zalo/ZaloCopyListener";
import { SiteSettingsProvider } from "@/components/settings/SiteSettingsProvider";
import { getPublicSettings } from "@/lib/content";

/**
 * Layout cho toàn bộ trang khách hàng: header cố định, footer, nút Zalo nổi.
 * Lưu ý: header cố định (position: fixed) nên mỗi trang tự chừa khoảng trên bằng `pt-header`,
 * riêng trang chủ để hero tràn lên dưới header.
 * Cài đặt chung (hotline, Zalo, bật/tắt giá) đọc từ database (có cache) và truyền cho Client Component qua context.
 */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getPublicSettings();
  return (
    <SiteSettingsProvider value={settings}>
      <a
        href="#noi-dung"
        className="sr-only z-[70] rounded-lg bg-charcoal px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Bỏ qua menu, đến nội dung chính
      </a>
      {/* Header đọc đường dẫn hiện tại (usePathname) → phải nằm trong Suspense để Next dựng sẵn được
          trang có đường dẫn động (vd sản phẩm admin vừa thêm). Trang tĩnh vẫn có header ngay trong HTML. */}
      <Suspense fallback={null}>
        <SiteHeader />
      </Suspense>
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <FloatingZalo />
      <ZaloCopyListener />
    </SiteSettingsProvider>
  );
}
