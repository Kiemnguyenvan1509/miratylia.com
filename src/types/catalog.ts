/**
 * Kiểu dữ liệu sản phẩm — khớp với thiết kế database ở QUY_TRINH_DU_AN.md (giai đoạn 6).
 * Dữ liệu mẫu ở mốc A phải theo đúng các kiểu này để mốc B chỉ cần đổi nguồn dữ liệu.
 */
import type { CategorySlug } from "@/config/site";

export type PerfumeAttributes = {
  scentFamily?: string; // Nhóm hương: Hoa cỏ, Gỗ, Cam chanh...
  concentration?: "EDP" | "EDT" | "Parfum" | "EDC";
  gender?: "Nam" | "Nữ" | "Unisex";
};

export type FreshFlowerAttributes = {
  flowerType?: string; // Hồng, Tulip, Lan...
  color?: string;
};

export type SoapFlowerAttributes = {
  style?: "Hộp" | "Bó" | "Giỏ";
};

export type ProductAttributes = PerfumeAttributes | FreshFlowerAttributes | SoapFlowerAttributes;

export type ProductVariant = {
  id: string;
  name: string; // 30ml, 50ml, Size M...
  price: number; // VND
  isDefault: boolean;
  sortOrder: number;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
};

/** Trạng thái bán hàng: đang bán / nhận đặt trước / tạm hết hàng (vẫn hiện trang để khách nhắn Zalo). */
export type StockStatus = "in_stock" | "preorder" | "out_of_stock";

export type Product = {
  id: string;
  category: CategorySlug;
  name: string;
  slug: string;
  brand?: string;
  shortDescription: string;
  description: string;
  attributes: ProductAttributes;
  variants: ProductVariant[];
  images: ProductImage[];
  isFeatured: boolean;
  isVisible: boolean;
  /** Mặc định "in_stock" nếu thiếu (dữ liệu mẫu cũ). */
  stockStatus?: StockStatus;
  /** Ẩn giá riêng sản phẩm này (hiện "Liên hệ"), bất kể công tắc giá toàn web. */
  hidePrice?: boolean;
  createdAt: string; // ISO date
};

export type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  productIds: string[];
  /** Dòng phụ ngắn trên tiêu đề, ví dụ "Quà tặng kỷ niệm" */
  eyebrow?: string;
  /** 2–3 điểm nhấn hiển thị dạng thẻ */
  highlights?: string[];
};

export type Banner = {
  id: string;
  placement: "hero" | CategorySlug;
  imageUrl: string;
  title: string;
  ctaLabel?: string;
  ctaHref?: string;
  sortOrder: number;
};
