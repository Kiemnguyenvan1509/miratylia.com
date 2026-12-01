"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";

/** Thông báo vì sao người dùng ở trang đăng nhập (?ly-do=...). */
export function LoginReason() {
  const reason = useSearchParams().get("ly-do");
  if (reason === "doi-mat-khau") {
    return (
      <p role="status" className="flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2 text-body-sm text-green-800">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
        Đã đổi mật khẩu. Mọi thiết bị đã được đăng xuất — vui lòng đăng nhập lại bằng mật khẩu mới.
      </p>
    );
  }
  if (reason === "het-phien") {
    return (
      <p role="status" className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-body-sm text-amber-900">
        <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
        Phiên đăng nhập đã kết thúc (không thao tác quá 10 phút hoặc đã đăng xuất từ thiết bị khác). Vui lòng đăng nhập lại.
      </p>
    );
  }
  return null;
}
