import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Lệch thời điểm xuất hiện (ms, quy đổi sang vị trí cuộn) để tạo hiệu ứng bậc thang. */
  delay?: number;
};

/**
 * Hiệu ứng Fade In khi cuộn (Quy chuẩn 01 trong bản Stitch) — chạy hoàn toàn bằng CSS
 * (scroll-driven animations, xem `.reveal` trong globals.css), không cần JavaScript.
 * Trình duyệt chưa hỗ trợ / người dùng bật "giảm chuyển động": nội dung hiển thị ngay, không hiệu ứng.
 * (Tối ưu A6: bản cũ dùng IntersectionObserver cho từng khối → tốn thời gian hydrate.)
 */
export function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  return (
    <div className={`reveal ${className}`} style={delay ? ({ "--reveal-offset": `${delay / 25}%` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}
