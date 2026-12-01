/**
 * Cấu hình PM2 trên VPS:  pm2 start deploy/ecosystem.config.cjs && pm2 save
 * Biến môi trường (DATABASE_URL...) đọc từ file .env trong thư mục web/ (Next.js tự nạp).
 */
module.exports = {
  apps: [
    {
      name: "miratylia",
      cwd: __dirname + "/..",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3100 -H 127.0.0.1",
      // 1 tiến trình: cache dữ liệu của Next.js nằm trong bộ nhớ, chạy nhiều tiến trình sẽ lệch cache.
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "700M",
      env: { NODE_ENV: "production" },
    },
  ],
};
