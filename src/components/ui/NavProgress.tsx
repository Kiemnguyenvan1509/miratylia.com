"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thanh tiến trình mảnh màu đồng ở mép trên màn hình khi đang chuyển trang (A1).
 * Bắt đầu khi bấm một link nội bộ sang trang khác; kết thúc khi đường dẫn đổi.
 * Bỏ qua: link mở tab mới, link tải file, link #neo trong cùng trang, bấm kèm Ctrl/Cmd/Shift.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const here = window.location;
      if (url.pathname === here.pathname && url.search === here.search) return; // cùng trang (kể cả #neo)
      clear();
      setState("loading");
      // An toàn: nếu vì lý do nào đó không đổi trang (lỗi mạng...), tự ẩn sau 10 giây.
      timers.current.push(window.setTimeout(() => setState("idle"), 10_000));
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Đường dẫn đổi → chạy nốt tới 100% rồi ẩn.
  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- kết thúc hiệu ứng khi trang mới đã hiển thị
    setState((s) => (s === "loading" ? "done" : s));
    timers.current.push(window.setTimeout(() => setState("idle"), 400));
    return clear;
  }, [pathname]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]">
      <div
        className={`h-full bg-bronze shadow-[0_0_8px_rgba(139,90,43,0.6)] ${
          state === "loading"
            ? "w-[85%] opacity-100 transition-[width] duration-[6000ms] ease-[cubic-bezier(0.1,0.7,0.3,1)]"
            : state === "done"
              ? "w-full opacity-0 transition-[width,opacity] duration-300 ease-out"
              : "w-0 opacity-0 transition-none"
        } motion-reduce:transition-none`}
      />
    </div>
  );
}
