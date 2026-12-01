/**
 * Kết nối PostgreSQL (tự cài trên VPS). Chỉ dùng phía server.
 * Chuỗi kết nối lấy từ biến môi trường DATABASE_URL (xem .env.example).
 */
import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

declare global {
  // Giữ 1 pool duy nhất khi `next dev` nạp lại module (HMR), tránh mở quá nhiều kết nối.
  var __miraPgPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Thiếu biến môi trường DATABASE_URL (xem web/.env.example).");
  }
  const pool = new Pool({
    connectionString,
    // Website nhỏ (~50 sản phẩm, dữ liệu được cache) → vài kết nối là đủ.
    // Lúc `next build` có nhiều tiến trình chạy song song → mỗi tiến trình chỉ mở 1 kết nối,
    // tránh vượt giới hạn kết nối của user khách trên Supabase dùng chung.
    max: process.env.NEXT_PHASE === "phase-production-build" ? 1 : Number(process.env.DATABASE_POOL_MAX ?? 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  // Lỗi của kết nối đang rảnh (ví dụ Postgres khởi động lại) không được làm sập tiến trình Node.
  pool.on("error", (err) => console.error("[db] Lỗi kết nối PostgreSQL:", err.message));
  return pool;
}

export function getPool(): Pool {
  globalThis.__miraPgPool ??= createPool();
  return globalThis.__miraPgPool;
}

/** Chạy nhiều câu SQL trong một transaction: lỗi ở bất kỳ câu nào → hoàn tác toàn bộ. */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Chạy câu SQL có tham số ($1, $2...). Không bao giờ nối chuỗi giá trị vào SQL. */
export async function query<T extends QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
