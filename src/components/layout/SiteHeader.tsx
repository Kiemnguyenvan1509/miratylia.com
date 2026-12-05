"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, Search } from "lucide-react";
import { mainNav } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { MobileMenu } from "./MobileMenu";
import { useNavState } from "./useNavState";

/**
 * Header cố định. Cuộn quá 40px thì thu gọn 80px → 68px và đậm nền hơn
 * (Quy chuẩn 06 trong bản Stitch "Quy chuẩn chuyển động").
 */
export function SiteHeader() {
  const { hrefFor, isActive } = useNavState();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 backdrop-blur-md transition-all duration-500 ${
          scrolled ? "bg-canvas/95 shadow-[0_4px_20px_rgba(0,0,0,0.04)]" : "bg-canvas/85 shadow-header"
        }`}
      >
        <div
          className={`mx-auto flex max-w-site items-center justify-between gap-6 px-margin-mobile transition-[height] duration-500 lg:px-12 ${
            scrolled ? "h-[68px]" : "h-header"
          }`}
        >
          <Logo
            eager
            className={`transition-[height] duration-500 ${scrolled ? "h-11" : "h-12 lg:h-14"}`}
          />

          {/* 8 mục menu: màn 1280–1399px thu nhỏ chữ/khoảng cách để luôn nằm trên 1 dòng (không xuống dòng) */}
          <nav aria-label="Menu chính" className="hidden items-center gap-4 xl:flex min-[1400px]:gap-7">
            {mainNav.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={hrefFor(item)}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 text-[13px] tracking-wide whitespace-nowrap uppercase transition-colors min-[1400px]:text-body-sm min-[1400px]:tracking-wider after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-primary after:transition-transform after:duration-300 ${
                    active
                      ? "font-semibold text-primary after:scale-x-100"
                      : "text-on-surface-variant after:scale-x-0 hover:text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link
              href="/tim-kiem"
              aria-label="Tìm kiếm sản phẩm"
              className="flex size-11 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            >
              <Search className="size-5" aria-hidden />
            </Link>
            <ZaloButton
              aria-label="Tư vấn qua Zalo"
              className="hidden min-h-11 items-center gap-2 rounded-zalo bg-zalo px-4 text-label-button text-white shadow-[0_4px_14px_rgba(0,104,255,0.25)] transition-all hover:bg-zalo-hover hover:shadow-zalo sm:flex"
            >
              <MessageCircle className="size-[18px]" aria-hidden />
              {/* Màn 1280–1399px: chỉ hiện biểu tượng để đủ chỗ cho menu (aria-label vẫn đọc "Tư vấn qua Zalo") */}
              <span className="whitespace-nowrap xl:max-[1399px]:hidden">Tư vấn Zalo</span>
            </ZaloButton>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Mở menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex size-11 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container-high xl:hidden"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
