"use server";

/**
 * Tài khoản admin: xem thông tin + đổi mật khẩu (popup ở menu trái).
 * Nhập sai mật khẩu hiện tại cũng tính vào giới hạn 5 lần / 15 phút như khi đăng nhập.
 */
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/admin/password";
import { currentSessionHash, destroyAllSessions, destroySession, getAdmin, loginPath, requireAdmin } from "@/lib/admin/session";

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export type AccountInfo = { email: string; createdAt: string; lastLoginAt: string | null; otherSessions: number };

export async function getAccountInfoAction(): Promise<AccountInfo> {
  const admin = await requireAdmin();
  const current = await currentSessionHash();
  const [row] = await query<{ createdAt: string; lastLoginAt: string | null; otherSessions: number }>(
    `select to_char(u.created_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY') as "createdAt",
            to_char(u.last_login_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY') as "lastLoginAt",
            (select count(*) from admin_sessions s
              where s.user_id = u.id and s.expires_at > now() and s.token_hash is distinct from $2)::int as "otherSessions"
     from admin_users u where u.id = $1`,
    [admin.id, current],
  );
  return { email: admin.email, ...row };
}

export type ChangePasswordState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"current" | "next" | "confirm", string>>;
};

export async function changePasswordAction(_prev: ChangePasswordState, formData: FormData): Promise<ChangePasswordState> {
  const admin = await requireAdmin();
  const current = String(formData.get("current") ?? "").slice(0, 200);
  const next = String(formData.get("next") ?? "").slice(0, 200);
  const confirm = String(formData.get("confirm") ?? "").slice(0, 200);

  const fieldErrors: ChangePasswordState["fieldErrors"] = {};
  if (!current) fieldErrors.current = "Nhập mật khẩu hiện tại";
  const problem = passwordProblem(next);
  if (problem) fieldErrors.next = problem;
  else if (next === current) fieldErrors.next = "Mật khẩu mới phải khác mật khẩu hiện tại";
  if (next !== confirm) fieldErrors.confirm = "Mật khẩu nhập lại không khớp";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const [attempt] = await query<{ locked_until: Date | null }>(
    "select locked_until from admin_login_attempts where email = $1",
    [admin.email],
  );
  if (attempt?.locked_until && attempt.locked_until > new Date()) {
    const minutes = Math.ceil((attempt.locked_until.getTime() - Date.now()) / 60_000);
    return { message: `Nhập sai quá nhiều lần. Thử lại sau ${minutes} phút.` };
  }

  const [user] = await query<{ password_hash: string }>("select password_hash from admin_users where id = $1", [admin.id]);
  if (!user || !(await verifyPassword(current, user.password_hash))) {
    await query(
      `insert into admin_login_attempts (email, failed_count, locked_until, updated_at)
       values ($1, 1, null, now())
       on conflict (email) do update set
         failed_count = case when admin_login_attempts.locked_until < now() then 1 else admin_login_attempts.failed_count + 1 end,
         locked_until = case when (case when admin_login_attempts.locked_until < now() then 1 else admin_login_attempts.failed_count + 1 end) >= $2
                             then now() + make_interval(mins => $3) else null end,
         updated_at = now()`,
      [admin.email, MAX_FAILS, LOCK_MINUTES],
    );
    return { fieldErrors: { current: "Mật khẩu hiện tại không đúng" } };
  }

  await query("update admin_users set password_hash = $2 where id = $1", [admin.id, await hashPassword(next)]);
  await query("delete from admin_login_attempts where email = $1", [admin.email]);
  // Đăng xuất MỌI thiết bị (kể cả máy đang dùng) → đăng nhập lại bằng mật khẩu mới.
  // Thiết bị khác đang mở trang admin sẽ tự về trang đăng nhập ở lần kiểm tra kế tiếp (≤ 1 phút).
  await destroyAllSessions(admin.id);
  redirect(loginPath("doi-mat-khau"));
}

/**
 * Nhịp "đang hoạt động" từ trình duyệt (gửi khi người dùng có thao tác, tối đa ~1 lần/phút).
 * Phiên đã bị hủy (đổi mật khẩu ở máy khác, hết thời gian chờ) → trình duyệt chuyển về trang đăng nhập.
 */
export async function heartbeatAction(): Promise<{ ok: boolean }> {
  return { ok: Boolean(await getAdmin()) };
}

/** Hết thời gian không hoạt động → hủy phiên, về trang đăng nhập kèm thông báo. */
export async function idleLogoutAction() {
  await destroySession();
  redirect(loginPath("het-phien"));
}
