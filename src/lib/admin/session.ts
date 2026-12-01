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

export const SESSION_COOKIE = "mt_admin";
const SESSION_DAYS = 7;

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

/** Admin đang đăng nhập, hoặc null. */
export async function getAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const rows = await query<AdminUser>(
    `select u.id, u.email from admin_sessions s join admin_users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [sha256(token)],
  );
  return rows[0] ?? null;
}

/** Bắt buộc đăng nhập: chưa đăng nhập → chuyển về trang đăng nhập. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/dang-nhap");
  return admin;
}
