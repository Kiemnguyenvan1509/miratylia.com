import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { IdleLogout } from "@/components/admin/IdleLogout";

/**
 * Khung trang quản trị. Menu là phần tĩnh; nội dung từng trang đọc phiên đăng nhập (requireAdmin)
 * nên nằm trong <Suspense> (yêu cầu của Cache Components).
 */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <AdminNav />
      {/* Không thao tác 10 phút → tự đăng xuất (kèm cảnh báo trước 1 phút) */}
      <IdleLogout />
      <main className="mx-auto flex w-full max-w-5xl min-w-0 flex-1 flex-col gap-5 px-4 py-5 sm:px-6 lg:py-8">
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center py-24 text-charcoal/50">
              <Loader2 className="size-6 animate-spin" aria-label="Đang tải" />
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
