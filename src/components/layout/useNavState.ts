"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { mainNav, type NavItem } from "@/config/site";

/**
 * Trạng thái điều hướng dùng chung cho header và menu mobile:
 * - Ở trang chủ: các mục danh mục trỏ tới #section (cuộn mượt), có scroll-spy.
 * - Ở trang khác: trỏ tới trang danh mục riêng.
 */
export function useNavState() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (!isHome) return;
    const sections = mainNav
      .map((item) => item.sectionId && document.getElementById(item.sectionId))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      // Section được coi là "đang xem" khi chiếm dải giữa màn hình.
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    // Về đầu trang (hero) thì bỏ đánh dấu.
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) setActiveSection(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome]);

  function hrefFor(item: NavItem): string {
    return isHome && item.sectionId ? `#${item.sectionId}` : item.href;
  }

  function isActive(item: NavItem): boolean {
    if (isHome) {
      if (item.sectionId) return activeSection === item.sectionId;
      return item.href === "/" && activeSection === null;
    }
    if (item.href === "/") return false;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return { pathname, isHome, hrefFor, isActive };
}
