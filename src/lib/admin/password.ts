/**
 * Mã hóa mật khẩu admin bằng scrypt (có sẵn trong Node, không cần thư viện).
 * Định dạng lưu: scrypt$<N>$<r>$<p>$<salt base64>$<hash base64>
 * Dùng chung cho Next.js và script tạo tài khoản (scripts/create-admin.ts) → không import "server-only".
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";

const N = 2 ** 15;
const R = 8;
const P = 1;
const KEYLEN = 64;

function scrypt(password: string, salt: Buffer, keylen: number, opts: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scryptCb(password, salt, keylen, { ...opts, maxmem: 128 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password.normalize("NFKC"), salt, KEYLEN, { N, r: R, p: P });
  return ["scrypt", N, R, P, salt.toString("base64"), hash.toString("base64")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, saltB64, hashB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Mật khẩu hợp lệ: ≥ 10 ký tự. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "Mật khẩu cần ít nhất 10 ký tự";
  if (password.length > 200) return "Mật khẩu quá dài";
  return null;
}
