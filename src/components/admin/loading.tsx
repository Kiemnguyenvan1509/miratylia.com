"use client";

/**
 * Hiệu ứng chờ dùng chung cho trang quản trị.
 * - Spinner: vòng xoay, màu theo chữ của nút.
 * - LinkPending: đặt BÊN TRONG <Link>, hiện vòng xoay nhỏ khi trang đích đang tải (B11).
 * - PendingButton: nút submit trong <form action>, tự hiện vòng xoay khi form đang gửi.
 */
import { useFormStatus } from "react-dom";
import { useLinkStatus } from "next/link";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function Spinner({ className = "size-4" }: { className?: string }) {
  return <Loader2 aria-hidden className={`${className} shrink-0 animate-spin motion-reduce:animate-none`} />;
}

/** Luôn chiếm chỗ cố định (không làm xô lệch bố cục), chỉ đổi độ mờ. */
export function LinkPending({ className = "size-4" }: { className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <span aria-hidden className={`inline-flex ${className} shrink-0 transition-opacity ${pending ? "opacity-100" : "opacity-0"}`}>
      {pending && <Spinner className={className} />}
    </span>
  );
}

export function PendingButton({
  children, pendingText, className, icon,
}: { children: ReactNode; pendingText: string; className: string; icon?: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending ? <Spinner className="size-5" /> : icon}
      {pending ? pendingText : children}
    </button>
  );
}
