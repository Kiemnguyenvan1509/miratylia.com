#!/usr/bin/env node
/**
 * Chạy các file SQL trong db/migrations theo thứ tự tên (001_, 002_...).
 * Mỗi file chạy đúng một lần, trong một transaction, và được ghi vào bảng schema_migrations.
 *
 *   npm run db:migrate
 *
 * Muốn đổi cấu trúc database: tạo file mới (ví dụ 002_them_cot.sql), KHÔNG sửa file đã chạy.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { loadEnv } from "./env.mjs";

loadEnv();

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL (xem .env.example).");
  await client.connect();
  await client.query(`create table if not exists schema_migrations (
    name text primary key,
    applied_at timestamptz not null default now()
  )`);
  // Khóa để hai lần chạy song song (ví dụ deploy trùng) không chạy cùng một migration.
  await client.query("select pg_advisory_lock(727001)");

  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  let applied = 0;

  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(dir, file), "utf8");
    process.stdout.write(`→ ${file} ... `);
    try {
      await client.query("begin");
      await client.query(sql);
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log("xong");
      applied++;
    } catch (err) {
      await client.query("rollback");
      console.log("LỖI");
      throw err;
    }
  }
  console.log(applied ? `Đã chạy ${applied} migration.` : "Database đã ở phiên bản mới nhất.");
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => client.end());
