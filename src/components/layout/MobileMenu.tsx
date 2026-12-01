"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronRight, MessageCircle, Phone, X } from "lucide-react";
import { categories, mainNav } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { useNavState } from "./useNavState";

type MobileMenuProps = { open: boolean; onClose: () => void };

/** Menu hamburger cho mobile/tablet: trượt từ phải, khóa cuộn nền, đóng bằng Esc / nền mờ / chọn mục. */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { hrefFor, isActive, pathname } = useNavState();
  const contact = useSiteSettings();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Đóng khi chuyển trang.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[60] overflow-hidden xl:hidden ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-charcoal/30 backdrop-blur-sm transition-opacity duration-500 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-canvas shadow-lift transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-header items-center justify-between border-b border-charcoal/5 px-margin-mobile">
          <Logo className="h-11" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className="flex size-11 items-center justify-center rounded-full hover:bg-surface-container-high"
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>

        <nav aria-label="Menu chính" className="flex-1 overflow-y-auto px-margin-mobile py-4">
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const active = isActive(item);
              const accent = item.sectionId ? categories[item.sectionId].accent : undefined;
              return (
                <li key={item.href} className="border-b border-charcoal/5 last:border-0">
                  <Link
                    href={hrefFor(item)}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-14 items-center justify-between gap-3 font-serif text-headline-sm transition-colors ${
                      active ? "text-primary" : "text-on-surface"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {accent && <span className="size-2.5 rounded-full" style={{ background: accent }} aria-hidden />}
                      {item.label}
                    </span>
                    <ChevronRight className="size-5 text-outline" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className="flex flex-col gap-3 border-t border-charcoal/5 px-margin-mobile pt-4"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <ZaloButton className="flex min-h-12 items-center justify-center gap-2.5 rounded-zalo bg-zalo text-label-button text-white shadow-zalo">
            <MessageCircle className="size-5" aria-hidden />
            Tư vấn &amp; đặt hàng qua Zalo
          </ZaloButton>
          <a
            href={`tel:${contact.hotline.replace(/\s/g, "")}`}
            className="flex min-h-12 items-center justify-center gap-2.5 rounded-zalo border border-charcoal/15 text-label-button text-on-surface"
          >
            <Phone className="size-[18px]" aria-hidden />
            Hotline {contact.hotline}
          </a>
        </div>
      </aside>
    </div>
  );
}
