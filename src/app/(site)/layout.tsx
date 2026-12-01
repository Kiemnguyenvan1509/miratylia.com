import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingZalo } from "@/components/zalo/FloatingZalo";
import { ZaloCopyListener } from "@/components/zalo/ZaloCopyListener";

/**
 * Layout cho toàn bộ trang khách hàng: header cố định, footer, nút Zalo nổi.
 * Lưu ý: header cố định (position: fixed) nên mỗi trang tự chừa khoảng trên bằng `pt-header`,
 * riêng trang chủ để hero tràn lên dưới header.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#noi-dung"
        className="sr-only z-[70] rounded-lg bg-charcoal px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Bỏ qua menu, đến nội dung chính
      </a>
      <SiteHeader />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <FloatingZalo />
      <ZaloCopyListener />
    </>
  );
}
