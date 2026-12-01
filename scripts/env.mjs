/**
 * Nạp biến môi trường cho các script (giống thứ tự ưu tiên của Next.js):
 * biến đã có sẵn trong shell > .env.local > .env
 */
import { existsSync } from "node:fs";

export function loadEnv() {
  // process.loadEnvFile không ghi đè biến đã có → nạp file ưu tiên cao trước.
  for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) process.loadEnvFile(file);
  }
}
