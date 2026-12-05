/**
 * Cấu hình chung của website.
 * Phần `contact` là dữ liệu tạm — từ mốc C sẽ lấy từ bảng `settings` (admin sửa được).
 */

/**
 * Địa chỉ gốc của website — dùng cho mọi URL tuyệt đối (Open Graph, canonical, sitemap, JSON-LD).
 * Đặt trong .env: SITE_URL=http://157.10.200.113 (chạy thử) → SITE_URL=https://miratylia.com (khi có tên miền + SSL).
 * Đổi xong phải build lại (giá trị được ghi vào các trang dựng sẵn).
 */
const SITE_URL = (process.env.SITE_URL || "https://miratylia.com").replace(/\/+$/, "");

export const site = {
  name: "Mira Tylia",
  shortName: "Mira Tylia",
  domain: "miratylia.com",
  url: SITE_URL,
  /** Đang chạy thử bằng địa chỉ IP / localhost → gắn noindex toàn site (bot xem trước link vẫn đọc được). */
  isPreview: /^https?:\/\/(\d{1,3}(\.\d{1,3}){3}|localhost)(:\d+)?$/i.test(SITE_URL),
  description:
    "Mira Tylia — nước hoa, hoa tươi và hoa sáp cao cấp. Tư vấn và đặt hàng nhanh qua Zalo.",
  tagline:
    "Nước hoa, hoa tươi và hoa sáp được tuyển chọn tinh tế, mang cảm hứng nghỉ dưỡng thiên nhiên. Tư vấn và đặt hàng trực tiếp qua Zalo.",
  locale: "vi_VN",
} as const;

/** Thông tin liên hệ tạm (placeholder) — sẽ chuyển sang bảng `settings`. */
export const contact = {
  /** Link Zalo OA, dạng https://zalo.me/<OA_ID>. TODO: thay link thật. */
  zaloOaUrl: "https://zalo.me/",
  hotline: "0900 000 000",
  address: "Địa chỉ cửa hàng (cập nhật sau)",
  mapUrl: "https://maps.google.com/",
  /**
   * Link nhúng Google Maps (Google Maps → Chia sẻ → Nhúng bản đồ → lấy giá trị src của iframe).
   * Để trống thì trang Liên hệ hiện khung chờ thay vì bản đồ.
   */
  mapEmbedUrl: "",
  openingHours: "08:00 – 21:00, Thứ 2 – Chủ nhật",
  /** {product} được thay bằng tên sản phẩm (kèm phiên bản nếu có). */
  zaloMessageTemplate: "Xin chào, tôi muốn tư vấn và đặt mua sản phẩm {product}.",
  showPrices: true,
  socials: [
    { name: "Facebook", url: "" },
    { name: "Instagram", url: "" },
    { name: "TikTok", url: "" },
  ] as { name: "Facebook" | "Instagram" | "TikTok"; url: string }[],
  policies: [
    {
      title: "Chính sách mua hàng",
      content:
        "Khách hàng chọn sản phẩm trên website và bấm nút Zalo để được tư vấn. Đơn hàng được xác nhận qua Zalo hoặc hotline trước khi giao.",
    },
    {
      title: "Chính sách giao hàng",
      content:
        "Giao hàng tận nơi trong nội thành và gửi tỉnh. Hoa tươi được giao trong ngày theo khung giờ khách hẹn. Phí giao hàng được báo khi xác nhận đơn.",
    },
    {
      title: "Chính sách đổi trả",
      content:
        "Đổi trả nếu sản phẩm lỗi hoặc không đúng mẫu đã xác nhận. Vui lòng liên hệ trong vòng 24 giờ kể từ khi nhận hàng, kèm hình ảnh sản phẩm.",
    },
  ],
};

export type CategorySlug = "nuoc-hoa" | "hoa-tuoi" | "hoa-sap";

export type CategoryTheme = {
  name: string;
  eyebrow: string;
  href: string;
  /** Màu nhấn (thanh phân cách, chấm màu, nền huy hiệu) */
  accent: string;
  /** Màu chữ nhấn — đậm hơn accent để đạt tương phản ≥ 4.5:1 trên nền sáng */
  accentText: string;
  /** Nền phẳng (dùng cho thẻ, khối nhỏ) */
  background: string;
  /** Nền gradient của section trên trang chủ (theo bản Stitch) */
  gradient: string;
  /** Lớp phủ trên ảnh chủ đề để chữ trắng dễ đọc */
  overlay: string;
};

/** 3 danh mục cố định với màu riêng theo BRIEF / DESIGN.md. */
export const categories: Record<CategorySlug, CategoryTheme> = {
  "nuoc-hoa": {
    name: "Nước hoa",
    eyebrow: "Perfume",
    href: "/nuoc-hoa",
    accent: "var(--color-perfume-navy)",
    accentText: "var(--color-perfume-navy)",
    background: "var(--color-perfume-bg)",
    gradient: "linear-gradient(180deg, #f4f8fb 0%, #faf7f2 100%)",
    overlay: "linear-gradient(0deg, rgba(15,42,74,0.82) 0%, rgba(15,42,74,0.25) 55%, transparent 100%)",
  },
  "hoa-tuoi": {
    name: "Hoa tươi",
    eyebrow: "Fresh Flowers",
    href: "/hoa-tuoi",
    accent: "var(--color-fresh-leaf)",
    accentText: "#4f6e4b",
    background: "var(--color-fresh-linen)",
    gradient: "linear-gradient(180deg, #f3f7f2 0%, #fbf8ee 100%)",
    overlay: "linear-gradient(0deg, rgba(47,66,45,0.82) 0%, rgba(47,66,45,0.22) 55%, transparent 100%)",
  },
  "hoa-sap": {
    name: "Hoa sáp",
    eyebrow: "Soap Flowers",
    href: "/hoa-sap",
    accent: "var(--color-soap-lavender)",
    accentText: "#74598f",
    background: "var(--color-soap-warm)",
    gradient: "linear-gradient(180deg, #faf3f2 0%, #f8f5fc 50%, #faf7f2 100%)",
    overlay: "linear-gradient(0deg, rgba(74,52,92,0.80) 0%, rgba(74,52,92,0.22) 55%, transparent 100%)",
  },
};

export type NavItem = {
  label: string;
  href: string;
  /** Khi đang ở trang chủ, bấm menu sẽ cuộn đến section có id này thay vì mở trang mới. */
  sectionId?: CategorySlug;
};

/** Menu chính (Đặc Tả mục 1). */
export const mainNav: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Nước hoa", href: "/nuoc-hoa", sectionId: "nuoc-hoa" },
  { label: "Hoa tươi", href: "/hoa-tuoi", sectionId: "hoa-tuoi" },
  { label: "Hoa sáp", href: "/hoa-sap", sectionId: "hoa-sap" },
  { label: "Bộ sưu tập", href: "/bo-suu-tap" },
  { label: "Cẩm nang", href: "/cam-nang" },
  { label: "Về chúng tôi", href: "/ve-chung-toi" },
  { label: "Liên hệ", href: "/lien-he" },
];
