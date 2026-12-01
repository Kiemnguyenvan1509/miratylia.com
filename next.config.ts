import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Upload ảnh trong trang admin (trình duyệt đã thu nhỏ ảnh trước khi gửi, thường < 3MB).
    serverActions: { bodySizeLimit: "16mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Ảnh mẫu từ bản thiết kế Stitch (mốc A). Ảnh thật do admin upload, lưu trên ổ đĩa VPS (/uploads/, mốc C2).
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
