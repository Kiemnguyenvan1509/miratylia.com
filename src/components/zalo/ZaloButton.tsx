"use client";

import type { ReactNode } from "react";
import { zaloMessage, type ZaloContext } from "@/lib/zalo";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";

type ZaloButtonProps = {
  context?: ZaloContext;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

/**
 * Nút mở Zalo OA. Link và mẫu lời nhắn lấy từ cài đặt admin (context).
 * Nếu ngữ cảnh có lời nhắn (sản phẩm, danh mục, bộ sưu tập, tìm kiếm), lời nhắn được gắn vào
 * `data-zalo-message`; một bộ lắng nghe duy nhất (`ZaloCopyListener`) sẽ sao chép lời nhắn khi bấm.
 * Link trỏ thẳng zalo.me (không qua trang chuyển hướng) để điện thoại mở được app Zalo.
 */
export function ZaloButton({ context = { type: "general" }, className, children, ...rest }: ZaloButtonProps) {
  const { zaloOaUrl, zaloMessageTemplate } = useSiteSettings();
  const message = zaloMessage(context, zaloMessageTemplate);
  return (
    <a
      href={zaloOaUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-zalo-message={message ?? undefined}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}
