import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingZalo } from "@/components/zalo/FloatingZalo";
import { ZaloCopyListener } from "@/components/zalo/ZaloCopyListener";
import { Container } from "@/components/ui/Container";
import { SiteSettingsProvider } from "@/components/settings/SiteSettingsProvider";
import { getPublicSettings } from "@/lib/content";

export default async function NotFound() {
  const settings = await getPublicSettings();
  return (
    <SiteSettingsProvider value={settings}>
      {/* Header đọc đường dẫn hiện tại (usePathname) → phải nằm trong Suspense để Next dựng sẵn được
          trang có đường dẫn động (vd sản phẩm admin vừa thêm). Trang tĩnh vẫn có header ngay trong HTML. */}
      <Suspense fallback={null}>
        <SiteHeader />
      </Suspense>
      <main className="flex flex-1 items-center pt-header">
        <Container className="flex flex-col items-center gap-5 py-24 text-center">
          <span className="text-label-uppercase text-secondary uppercase">404</span>
          <h1 className="text-headline-lg-mobile lg:text-headline-lg">Không tìm thấy trang</h1>
          <p className="max-w-md text-body-md text-on-surface-variant">
            Trang bạn tìm có thể đã được đổi tên hoặc chưa có. Hãy quay về trang chủ để khám phá nước hoa, hoa tươi
            và hoa sáp.
          </p>
          <Link
            href="/"
            className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-charcoal px-7 text-label-button tracking-wider text-canvas uppercase transition-colors hover:bg-primary"
          >
            Về trang chủ
          </Link>
        </Container>
      </main>
      <SiteFooter />
      <FloatingZalo />
      <ZaloCopyListener />
    </SiteSettingsProvider>
  );
}
