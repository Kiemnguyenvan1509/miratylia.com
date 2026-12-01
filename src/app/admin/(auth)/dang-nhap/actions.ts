"use server";

import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/admin/password";
import { createSession, destroySession } from "@/lib/admin/session";

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export type LoginState = { error?: string; email?: string };

// Băm sẵn một mật khẩu giả: khi email không tồn tại vẫn tốn thời gian như khi sai mật khẩu
// (không để lộ email nào là tài khoản admin qua thời gian phản hồi).
const dummyHash = hashPassword("mat-khau-gia-khong-dung");

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { error: "Nhập email và mật khẩu", email };

  const [attempt] = await query<{ failed_count: number; locked_until: Date | null }>(
    "select failed_count, locked_until from admin_login_attempts where email = $1",
    [email],
  );
  if (attempt?.locked_until && attempt.locked_until > new Date()) {
    const minutes = Math.ceil((attempt.locked_until.getTime() - Date.now()) / 60_000);
    return { error: `Đăng nhập sai quá nhiều lần. Thử lại sau ${minutes} phút.`, email };
  }

  const [user] = await query<{ id: string; password_hash: string }>(
    "select id, password_hash from admin_users where email = $1",
    [email],
  );
  const ok = user ? await verifyPassword(password, user.password_hash) : (await verifyPassword(password, await dummyHash), false);

  if (!ok) {
    await query(
      `insert into admin_login_attempts (email, failed_count, locked_until, updated_at)
       values ($1, 1, null, now())
       on conflict (email) do update set
         failed_count = case when admin_login_attempts.locked_until < now() then 1 else admin_login_attempts.failed_count + 1 end,
         locked_until = case when (case when admin_login_attempts.locked_until < now() then 1 else admin_login_attempts.failed_count + 1 end) >= $2
                             then now() + make_interval(mins => $3) else null end,
         updated_at = now()`,
      [email, MAX_FAILS, LOCK_MINUTES],
    );
    return { error: "Email hoặc mật khẩu không đúng", email };
  }

  await query("delete from admin_login_attempts where email = $1", [email]);
  await query("update admin_users set last_login_at = now() where id = $1", [user!.id]);
  await createSession(user!.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/dang-nhap");
}
