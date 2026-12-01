"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, UserRound, X } from "lucide-react";
import {
  changePasswordAction, getAccountInfoAction, type AccountInfo, type ChangePasswordState,
} from "@/app/admin/(panel)/account-actions";
import { Spinner } from "./loading";

/** Nút "Đổi mật khẩu" ở menu trái + popup thông tin tài khoản & đổi mật khẩu. */
export function ChangePasswordButton({ onOpen }: { onOpen?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Mỗi lần mở là một form mới (xóa mật khẩu đã gõ, lỗi cũ).
  const [session, setSession] = useState(0);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onOpen?.();
          setSession((n) => n + 1);
          dialog.current?.showModal();
        }}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-charcoal/80 hover:bg-charcoal/5"
      >
        <KeyRound className="size-5" aria-hidden /> Đổi mật khẩu
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="doi-mat-khau-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-charcoal shadow-lift backdrop:bg-charcoal/50"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close(); // bấm ra ngoài để đóng
        }}
      >
        {session > 0 && <Panel key={session} onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const [info, setInfo] = useState<AccountInfo | null>(null);
  const [state, action, pending] = useActionState<ChangePasswordState, FormData>(changePasswordAction, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    getAccountInfoAction().then(setInfo).catch(() => {});
  }, []);

  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 id="doi-mat-khau-title" className="font-serif text-[22px]">Tài khoản</h2>
        <button type="button" onClick={onClose} aria-label="Đóng" className="flex size-10 items-center justify-center rounded-lg hover:bg-charcoal/5">
          <X className="size-5" />
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-xl bg-[#f6f3ef] p-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
          <UserRound className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 text-[14px]">
          {info ? (
            <>
              <p className="truncate font-semibold">{info.email}</p>
              <p className="text-charcoal/60">Đăng nhập gần nhất: {info.lastLoginAt ?? "—"}</p>
              {info.otherSessions > 0 && (
                <p className="text-charcoal/60">Đang đăng nhập thêm trên {info.otherSessions} thiết bị khác</p>
              )}
            </>
          ) : (
            <span className="flex items-center gap-2 text-charcoal/60"><Spinner /> Đang tải…</span>
          )}
        </div>
      </div>

      <form
        ref={form}
        // Gửi thủ công (không dùng form action) để React KHÔNG tự xóa các ô khi có lỗi — chỉ xóa khi đổi thành công.
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="flex flex-col gap-4"
        aria-busy={pending}
      >
        <fieldset disabled={pending} className="contents">
          <h3 className="text-[16px] font-semibold">Đổi mật khẩu</h3>
          <p className="admin-hint -mt-2">Đổi xong, mọi thiết bị (kể cả máy này) sẽ được đăng xuất — đăng nhập lại bằng mật khẩu mới.</p>
          <PasswordField name="current" label="Mật khẩu hiện tại" autoComplete="current-password" error={state.fieldErrors?.current} />
          <PasswordField name="next" label="Mật khẩu mới" autoComplete="new-password" error={state.fieldErrors?.next} hint="Ít nhất 10 ký tự." />
          <PasswordField name="confirm" label="Nhập lại mật khẩu mới" autoComplete="new-password" error={state.fieldErrors?.confirm} />

          {state.message && (
            <p role={state.ok ? "status" : "alert"} className={`rounded-lg px-3 py-2 text-[14px] ${state.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
              {state.message}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button type="submit" className="admin-btn admin-btn-primary min-w-40">
              {pending && <Spinner />}
              {pending ? "Đang lưu…" : "Lưu mật khẩu mới"}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={onClose}>
              {state.ok ? "Xong" : "Hủy"}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

function PasswordField({
  name, label, autoComplete, error, hint,
}: { name: string; label: string; autoComplete: string; error?: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="flex flex-col gap-1.5">
      <span className="admin-label">{label}</span>
      <span className="relative">
        <input
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          maxLength={200}
          aria-invalid={error ? true : undefined}
          className={`admin-input pr-12 ${error ? "border-red-400" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-charcoal/50 hover:text-charcoal"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
      {error ? <span className="text-[13px] font-medium text-red-700">{error}</span> : hint ? <span className="admin-hint">{hint}</span> : null}
    </label>
  );
}
