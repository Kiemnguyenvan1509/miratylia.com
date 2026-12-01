/**
 * Tạo tài khoản admin, hoặc đặt lại mật khẩu nếu email đã có (đồng thời đăng xuất mọi thiết bị).
 *
 *   npm run admin:create -- chu-shop@gmail.com              # tự sinh mật khẩu ngẫu nhiên và in ra MỘT lần
 *   npm run admin:create -- chu-shop@gmail.com 'MatKhauMoi'  # tự đặt mật khẩu (≥ 10 ký tự)
 */
import { randomBytes } from "node:crypto";
import pg from "pg";
import { hashPassword, passwordProblem } from "@/lib/admin/password";
import { loadEnv } from "./env.mjs";

loadEnv();

async function main() {
  const [emailArg, passwordArg] = process.argv.slice(2);
  const email = (emailArg ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Cách dùng: npm run admin:create -- <email> [mật_khẩu]");
  }
  const generated = !passwordArg;
  const password = passwordArg ?? randomBytes(12).toString("base64url");
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const hash = await hashPassword(password);
    const { rows } = await client.query<{ id: string; created: boolean }>(
      `insert into admin_users (email, password_hash) values ($1, $2)
       on conflict (email) do update set password_hash = excluded.password_hash
       returning id, (xmax = 0) as created`,
      [email, hash],
    );
    await client.query("delete from admin_sessions where user_id = $1", [rows[0].id]);
    await client.query("delete from admin_login_attempts where email = $1", [email]);
    console.log(rows[0].created ? `Đã tạo tài khoản admin: ${email}` : `Đã đặt lại mật khẩu cho: ${email} (mọi thiết bị đã bị đăng xuất)`);
    if (generated) console.log(`Mật khẩu: ${password}\n→ Lưu lại ngay, mật khẩu này không hiện lại lần nữa.`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
