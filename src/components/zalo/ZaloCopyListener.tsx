"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2 } from "lucide-react";

/**
 * Bộ lắng nghe DUY NHẤT cho mọi nút Zalo trên trang (gắn một lần trong layout).
 * Khi khách bấm link có `data-zalo-message`: sao chép lời nhắn vào clipboard (ngay trong thao tác bấm,
 * không chặn việc mở Zalo) rồi hiện thông báo "dán vào ô chat Zalo".
 * Lý do: link zalo.me không hỗ trợ điền sẵn tin nhắn (xem giai đoạn 2 trong QUY_TRINH_DU_AN.md).
 */
export function ZaloCopyListener() {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[data-zalo-message]");
      const message = link?.getAttribute("data-zalo-message");
      if (!message || !navigator.clipboard) return;
      navigator.clipboard
        .writeText(message)
        .then(() => setToast(message))
        .catch(() => {});
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return createPortal(
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-[100] mx-auto flex max-w-md animate-[card-in_0.4s_ease-out_both] items-start gap-3 rounded-media bg-charcoal px-4 py-3 text-white shadow-lift sm:bottom-28"
    >
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#7fb2ff]" aria-hidden />
      <div className="flex flex-col gap-0.5">
        <span className="text-body-sm font-semibold">Đã sao chép lời nhắn — dán vào ô chat Zalo</span>
        <span className="text-body-sm text-white/85">“{toast}”</span>
      </div>
    </div>,
    document.body,
  );
}
