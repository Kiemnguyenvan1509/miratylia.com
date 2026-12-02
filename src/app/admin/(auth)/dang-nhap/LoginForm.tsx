"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { Spinner } from "@/components/admin/loading";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="flex flex-col gap-4" aria-busy={pending}>
      <fieldset disabled={pending} className="contents">
      <label className="flex flex-col gap-1.5">
        <span className="text-body-sm font-semibold">Email hoặc tên đăng nhập</span>
        <input
          name="email"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={state.email}
          className="admin-input"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-body-sm font-semibold">Mật khẩu</span>
        <input name="password" type="password" autoComplete="current-password" required className="admin-input" />
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-body-sm text-red-700">
          {state.error}
        </p>
      )}
      <button type="submit" className="admin-btn admin-btn-primary min-h-12">
        {pending && <Spinner className="size-5" />}
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
      </fieldset>
    </form>
  );
}
