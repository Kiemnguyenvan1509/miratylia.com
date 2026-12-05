"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen, ExternalLink, FolderHeart, Home, LayoutDashboard, LayoutGrid, LogOut, Menu, Package, Settings, Store, Trash2, X,
} from "lucide-react";
import { logout } from "@/app/admin/(auth)/dang-nhap/actions";
import { Logo } from "@/components/ui/Logo";
import { LinkPending, PendingButton } from "./loading";
import { ChangePasswordButton } from "./ChangePasswordDialog";

const NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: Package },
  { href: "/admin/bo-suu-tap", label: "Bộ sưu tập", icon: FolderHeart },
  { href: "/admin/cam-nang", label: "Cẩm nang", icon: BookOpen },
  { href: "/admin/trang-chu", label: "Trang chủ", icon: Home },
  { href: "/admin/danh-muc", label: "Trang danh mục", icon: LayoutGrid },
  { href: "/admin/ve-chung-toi", label: "Về chúng tôi", icon: Store },
  { href: "/admin/cai-dat", label: "Liên hệ & cài đặt", icon: Settings },
  { href: "/admin/thung-rac", label: "Thùng rác", icon: Trash2 },
];

function Links({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Quản trị" className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors ${
              active ? "bg-bronze text-white" : "text-charcoal/80 hover:bg-charcoal/5"
            }`}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span className="flex-1">{label}</span>
            <LinkPending />
          </Link>
        );
      })}
      <div className="my-2 border-t border-charcoal/10" />
      <a href="/" target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] text-charcoal/80 hover:bg-charcoal/5">
        <ExternalLink className="size-5" aria-hidden /> Xem website
      </a>
      <ChangePasswordButton />
      <form action={logout}>
        <PendingButton
          pendingText="Đang đăng xuất…"
          icon={<LogOut className="size-5" aria-hidden />}
          className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-charcoal/80 hover:bg-charcoal/5 disabled:opacity-70"
        >
          Đăng xuất
        </PendingButton>
      </form>
    </nav>
  );
}

export function AdminNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- đóng menu khi đổi trang
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      {/* Máy tính: cột trái cố định */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-charcoal/10 bg-white p-4 lg:flex">
        <Link href="/admin" className="flex items-center gap-2 px-2 pt-2">
          <Logo variant="stacked" className="h-14" />
          <span className="text-[13px] font-semibold tracking-wide text-charcoal/60 uppercase">Quản trị</span>
        </Link>
        <Links />
      </aside>

      {/* Điện thoại / tablet: thanh trên + menu trượt */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-charcoal/10 bg-white px-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <Logo variant="stacked" className="h-10" />
          <span className="text-[13px] font-semibold text-charcoal/60 uppercase">Quản trị</span>
        </Link>
        <button type="button" aria-label="Mở menu" onClick={() => setOpen(true)} className="flex size-11 items-center justify-center rounded-lg hover:bg-charcoal/5">
          <Menu className="size-6" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu quản trị">
          <button type="button" aria-label="Đóng menu" className="absolute inset-0 bg-charcoal/40" onClick={() => setOpen(false)} />
          <div className="absolute top-0 right-0 flex h-full w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto bg-white p-4 shadow-lift">
            <button type="button" aria-label="Đóng menu" onClick={() => setOpen(false)} className="ml-auto flex size-11 items-center justify-center rounded-lg hover:bg-charcoal/5">
              <X className="size-6" />
            </button>
            <Links onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
