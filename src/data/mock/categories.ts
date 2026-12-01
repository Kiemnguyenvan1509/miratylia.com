/**
 * DỮ LIỆU MẪU trang danh mục (mốc A). Mốc C: tiêu đề, mô tả, ảnh lấy từ bảng `categories`.
 */
import type { CategorySlug } from "@/config/site";

export type PriceRange = { id: string; label: string; min?: number; max?: number };

export type CategoryPageContent = {
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  imageAlt: string;
  /** Mốc lọc giá (theo giá thấp nhất của sản phẩm) */
  priceRanges: PriceRange[];
  consult: { title: string; text: string; zaloLabel: string };
};

export const categoryPages: Record<CategorySlug, CategoryPageContent> = {
  "nuoc-hoa": {
    eyebrow: "Haute Parfumerie",
    title: "Nước Hoa Tuyển Chọn",
    intro:
      "Tuyển tập hương thơm lấy cảm hứng từ gió biển, vỏ cam bergamot ngập nắng và lớp gỗ tuyết tùng trầm ấm. Mỗi chai đều có nhiều dung tích để bạn dễ lựa chọn.",
    image: "/mock/chu-de-nuoc-hoa.jpg",
    imageAlt: "Chai nước hoa thủy tinh trên lụa ngà và cát trắng",
    priceRanges: [
      { id: "duoi-3tr", label: "Dưới 3 triệu", max: 3_000_000 },
      { id: "3-4tr", label: "3 – 4 triệu", min: 3_000_000, max: 4_000_000 },
      { id: "tren-4tr", label: "Từ 4 triệu", min: 4_000_000 },
    ],
    consult: {
      title: "Chưa biết chọn mùi hương nào?",
      text: "Nhắn Zalo để được tư vấn mùi hương hợp sở thích, khí chất và dịp sử dụng của bạn.",
      zaloLabel: "Tư vấn mùi hương qua Zalo",
    },
  },
  "hoa-tuoi": {
    eyebrow: "Artisan Floristry",
    title: "Hoa Tươi Thiết Kế",
    intro:
      "Hoa tươi tuyển chọn từ Đà Lạt và hoa nhập khẩu, được cắm thủ công theo phong cách thanh lịch, mang tinh thần thư thái của những kỳ nghỉ ven biển.",
    image: "/mock/chu-de-hoa-tuoi.jpg",
    imageAlt: "Nghệ nhân cắm hoa hồng vườn Anh và bạch đàn",
    priceRanges: [
      { id: "duoi-2tr", label: "Dưới 2 triệu", max: 2_000_000 },
      { id: "2-3tr", label: "2 – 3 triệu", min: 2_000_000, max: 3_000_000 },
      { id: "tren-3tr", label: "Từ 3 triệu", min: 3_000_000 },
    ],
    consult: {
      title: "Muốn đặt mẫu hoa theo ý riêng?",
      text: "Gửi ý tưởng, màu sắc và ngân sách qua Zalo — cửa hàng sẽ gợi ý mẫu và gửi ảnh thực tế trước khi giao.",
      zaloLabel: "Đặt hoa theo yêu cầu qua Zalo",
    },
  },
  "hoa-sap": {
    eyebrow: "Everlasting Botanicals",
    title: "Hoa Sáp Vĩnh Cửu & Quà Tặng",
    intro:
      "Hoa sáp thơm chế tác thủ công, lưu giữ sắc màu và hương thơm êm dịu theo năm tháng — món quà tinh tế cho những dịp ý nghĩa.",
    image: "/mock/chu-de-hoa-sap.jpg",
    imageAlt: "Bình hoa sáp tông hồng phấn bên cửa sổ nhìn ra biển",
    priceRanges: [
      { id: "duoi-1tr", label: "Dưới 1 triệu", max: 1_000_000 },
      { id: "1-1.5tr", label: "1 – 1,5 triệu", min: 1_000_000, max: 1_500_000 },
      { id: "tren-1.5tr", label: "Từ 1,5 triệu", min: 1_500_000 },
    ],
    consult: {
      title: "Cần gói quà hoa sáp theo dịp?",
      text: "Nhắn Zalo để chọn màu hoa, kiểu hộp và lời chúc — cửa hàng hỗ trợ gói quà theo yêu cầu.",
      zaloLabel: "Tư vấn quà hoa sáp qua Zalo",
    },
  },
};

/** Cam kết hiển thị ở trang chi tiết. ⚠️ Cần chủ shop xác nhận trước khi chạy thật. */
export const productAssurances = [
  { icon: "message", title: "Tư vấn 1:1", text: "Trực tiếp qua Zalo" },
  { icon: "store", title: "Xem tại cửa hàng", text: "Trải nghiệm trước khi mua" },
  { icon: "camera", title: "Ảnh thực tế", text: "Gửi trước khi giao" },
  { icon: "gift", title: "Gói quà", text: "Theo yêu cầu" },
] as const;
