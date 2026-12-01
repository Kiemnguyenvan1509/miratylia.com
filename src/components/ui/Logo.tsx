import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import logoStacked from "@/assets/brand/logo.png";
import logoMark from "@/assets/brand/logo-mark.png";
import logoWordmark from "@/assets/brand/logo-wordmark.png";

type LogoProps = {
  /**
   * - "horizontal": biểu tượng M + chữ "Mira Tylia" xếp ngang (header, menu mobile)
   * - "stacked": logo gốc, biểu tượng M ở trên chữ (footer, trang giới thiệu)
   * - "mark": chỉ biểu tượng M + lọ nước hoa
   */
  variant?: "horizontal" | "stacked" | "mark";
  /** Class chiều cao, ví dụ "h-12". */
  className?: string;
  /** Logo ở màn hình đầu (header) → tải ngay nhưng ưu tiên thấp, không preload — nhường băng thông cho ảnh LCP. */
  eager?: boolean;
};

export function Logo({ variant = "horizontal", className = "h-12", eager }: LogoProps) {
  const loading = eager ? "eager" : undefined;
  // fetchPriority="low": React 19 tự preload ảnh không lazy — logo nhẹ, nhường ưu tiên cho ảnh LCP.
  const fetchPriority = eager ? "low" : undefined;
  return (
    <Link
      href="/"
      aria-label={`${site.name} — Trang chủ`}
      className={`inline-flex shrink-0 items-center gap-1.5 ${className}`}
    >
      {variant === "horizontal" ? (
        <>
          <Image src={logoMark} alt="" sizes="96px" loading={loading} fetchPriority={fetchPriority} className="h-full w-auto" />
          <Image src={logoWordmark} alt={site.name} sizes="120px" loading={loading} fetchPriority={fetchPriority} className="h-[52%] w-auto" />
        </>
      ) : (
        <Image
          src={variant === "stacked" ? logoStacked : logoMark}
          alt={site.name}
          sizes={variant === "stacked" ? "200px" : "96px"}
          loading={loading}
          fetchPriority={fetchPriority}
          className="h-full w-auto"
        />
      )}
    </Link>
  );
}
