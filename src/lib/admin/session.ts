/**
 * Phiên đăng nhập admin (Data Access Layer). Chỉ server.
 * - Cookie httpOnly chứa token ngẫu nhiên; database chỉ lưu SHA-256 của token.
 * - Mọi trang admin và mọi Server Action admin phải gọi requireAdmin() trước khi đọc/ghi dữ liệu.
 */
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { IDLE_MINUTES } from "./idle";

export const SESSION_COOKIE = "mt_admin";
const SESSION_DAYS = 7;
/**
 * Tự đăng xuất khi không hoạt động. Trình duyệt đếm đúng IDLE_MINUTES (components/admin/IdleLogout.tsx, hằng số ở ./idle.ts);
 * server cho dư 2 phút vì nhịp báo "đang hoạt động" từ trình duyệt gửi theo chu kỳ (không phải từng cú bấm).
 */
const SERVER_IDLE_MINUTES = IDLE_MINUTES + 2;

export type AdminUser = { id: string; email: string };

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** Cookie chỉ gửi qua HTTPS khi website chạy HTTPS (sau khi có tên miền + SSL). */
async function isHttps() {
  const h = await headers();
  return h.get("x-forwarded-proto") === "https" || process.env.ADMIN_COOKIE_SECURE === "true";
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await query("delete from admin_sessions where expires_at < now()");
  await query("insert into admin_sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [sha256(token), userId, expires]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isHttps(),
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("delete from admin_sessions where token_hash = $1", [sha256(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Mã băm token của phiên hiện tại (để khi đổi mật khẩu giữ lại phiên này, đăng xuất các thiết bị khác). */
export async function currentSessionHash(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? sha256(token) : null;
}

/**
 * Đường dẫn trang đăng nhập kèm lý do (trang đăng nhập hiện thông báo tương ứng).
 * het-phien: không hoạt động quá lâu / phiên bị hủy · doi-mat-khau: vừa đổi mật khẩu.
 */
export const LOGIN_PATH = "/admin/dang-nhap";
export const loginPath = (reason?: "het-phien" | "doi-mat-khau") => (reason ? `${LOGIN_PATH}?ly-do=${reason}` : LOGIN_PATH);

async function lookupSession(): Promise<{ admin: AdminUser | null; hadCookie: boolean }> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return { admin: null, hadCookie: Boolean(token) };
  const hash = sha256(token);
  const [row] = await query<AdminUser & { idle: boolean; stale: boolean }>(
    `select u.id, u.email,
            s.last_seen_at < now() - make_interval(mins => $2) as idle,
            s.last_seen_at < now() - interval '1 minute' as stale
     from admin_sessions s join admin_users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hash, SERVER_IDLE_MINUTES],
  );
  if (!row) return { admin: null, hadCookie: true };
  if (row.idle) {
    // Không hoạt động quá lâu → hủy phiên ngay cả khi trình duyệt đã tắt (không chỉ dựa vào bộ đếm phía trình duyệt).
    await query("delete from admin_sessions where token_hash = $1", [hash]);
    return { admin: null, hadCookie: true };
  }
  // Ghi lần hoạt động cuối (tối đa 1 lần/phút để đỡ ghi database).
  if (row.stale) await query("update admin_sessions set last_seen_at = now() where token_hash = $1", [hash]);
  return { admin: { id: row.id, email: row.email }, hadCookie: true };
}

/** Admin đang đăng nhập, hoặc null. Mỗi lần gọi cũng tính là một lần "đang hoạt động". */
export async function getAdmin(): Promise<AdminUser | null> {
  return (await lookupSession()).admin;
}

/** Bắt buộc đăng nhập: chưa đăng nhập → về trang đăng nhập; phiên hết hạn/bị hủy → kèm thông báo. */
export async function requireAdmin(): Promise<AdminUser> {
  const { admin, hadCookie } = await lookupSession();
  if (!admin) redirect(loginPath(hadCookie ? "het-phien" : undefined));
  return admin;
}

/** Đăng xuất mọi thiết bị của tài khoản (kể cả máy đang dùng) — dùng khi đổi mật khẩu. */
export async function destroyAllSessions(userId: string) {
  await query("delete from admin_sessions where user_id = $1", [userId]);
  (await cookies()).delete(SESSION_COOKIE);
}
