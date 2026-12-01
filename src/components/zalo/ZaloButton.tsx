import type { ReactNode } from "react";
import { zaloMessage, zaloUrl, type ZaloContext } from "@/lib/zalo";

type ZaloButtonProps = {
  context?: ZaloContext;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

/**
 * Nút mở Zalo OA — link HTML thuần (không cần JavaScript riêng cho từng nút).
 * Nếu ngữ cảnh có lời nhắn (sản phẩm, danh mục, bộ sưu tập, tìm kiếm), lời nhắn được gắn vào
 * `data-zalo-message`; một bộ lắng nghe duy nhất (`ZaloCopyListener`) sẽ sao chép lời nhắn khi bấm.
 * (Tối ưu A6: trước đây mỗi nút là một client component → tốn thời gian hydrate.)
 */
export function ZaloButton({ context = { type: "general" }, className, children, ...rest }: ZaloButtonProps) {
  const message = zaloMessage(context);
  return (
    <a
      href={zaloUrl()}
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
