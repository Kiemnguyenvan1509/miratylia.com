/**
 * DỮ LIỆU MẪU trang chủ (mốc A). Nội dung theo bản Stitch, đã đổi tên thương hiệu sang Mira Tylia.
 * Mốc C: hero & ảnh chủ đề lấy từ bảng `banners`, giới thiệu danh mục lấy từ bảng `categories`.
 *
 * ⚠️ Các câu mang tính cam kết (giao nhanh, ảnh thật trước khi giao...) cần chủ shop xác nhận trước khi chạy thật.
 */
import type { CategorySlug } from "@/config/site";

export type CategoryHomeContent = {
  eyebrow: string;
  title: string;
  intro: string;
  theme: { image: string; alt: string; eyebrow: string; title: string; description: string; zaloLabel: string };
  carouselTitle: string;
  featuredIds: string[];
  carouselIds: string[];
};

export const heroContent = {
  image: "/mock/hero-bien.jpg",
  imageAlt: "Bãi biển xanh trong, cát trắng và ánh nắng dịu buổi sáng",
  badge: "Luxury Nature · Nước hoa & Hoa",
  titleLine1: "Hương thơm & sắc hoa",
  titleLine2: "từ thiên nhiên",
  description:
    "Khám phá không gian kết hợp nước hoa tuyển chọn, hoa tươi theo mùa và hoa sáp cao cấp — mang cảm hứng nghỉ dưỡng biển thư thái.",
  primaryCta: { label: "Khám phá sản phẩm", href: "#nuoc-hoa" },
  highlights: [
    { title: "Nước hoa", text: "Tuyển chọn tinh tế" },
    { title: "Hoa tươi", text: "Cắm mới theo mùa" },
    { title: "Hoa sáp", text: "Lưu giữ bền lâu" },
  ],
};

export const categoryHome: Record<CategorySlug, CategoryHomeContent> = {
  "nuoc-hoa": {
    eyebrow: "Haute Parfumerie",
    title: "Không Gian Nước Hoa Nghệ Thuật",
    intro:
      "Tuyển chọn những nốt hương hiếm từ bờ biển Địa Trung Hải, tinh chất cam bergamot, vông vang và gỗ tuyết tùng trầm lắng. Tinh khiết, cá tính và khó phai nhòa.",
    theme: {
      image: "/mock/chu-de-nuoc-hoa.jpg",
      alt: "Chai nước hoa thủy tinh trên lụa ngà và cát trắng dưới nắng vàng",
      eyebrow: "Tuyển tập độc quyền",
      title: "Hơi Thở Đại Dương & Hương Gỗ Tinh Khiết",
      description:
        "Mỗi chai nước hoa là một bản giao hưởng của gió biển mặn mà hòa lẫn tinh dầu hoa cam và hổ phách tự nhiên.",
      zaloLabel: "Tư vấn mùi hương qua Zalo",
    },
    carouselTitle: "Nước hoa gợi ý mùa này",
    featuredIds: ["p01", "p02"],
    carouselIds: ["p03", "p04", "p05", "p06", "p07"],
  },
  "hoa-tuoi": {
    eyebrow: "Artisan Floristry",
    title: "Hoa Tươi Thiết Kế Theo Mùa",
    intro:
      "Những cánh hoa tuyển chọn từ vườn nhà kính Đà Lạt và hoa nhập khẩu cao cấp, được cắm thủ công theo phong cách thanh lịch, đượm phong vị resort tự nhiên.",
    theme: {
      image: "/mock/chu-de-hoa-tuoi.jpg",
      alt: "Nghệ nhân cắm hoa hồng vườn Anh, bạch đàn và hoa oải hương biển",
      eyebrow: "Floristry nghệ thuật",
      title: "Trao Gửi Sự Tươi Mới & Xanh Mát Mỗi Ngày",
      description: "Mỗi đơn hoa đều được chụp ảnh thực tế gửi quý khách duyệt trước khi giao.",
      zaloLabel: "Đặt hoa theo yêu cầu qua Zalo",
    },
    carouselTitle: "Mẫu hoa tươi được yêu thích",
    featuredIds: ["p08", "p09"],
    carouselIds: ["p10", "p11", "p12", "p13", "p14"],
  },
  "hoa-sap": {
    eyebrow: "Everlasting Botanicals",
    title: "Nghệ Thuật Hoa Sáp Vĩnh Cửu",
    intro:
      "Vẻ đẹp lưu giữ bền lâu từ cánh hoa sáp cao cấp tẩm hương tinh dầu tự nhiên — món quà lưu giữ kỷ niệm và làm đẹp không gian sống.",
    theme: {
      image: "/mock/chu-de-hoa-sap.jpg",
      alt: "Hộp hoa sáp tông hồng phấn và lavender sang trọng",
      eyebrow: "Độ bền 3–5 năm · Hương thơm tinh tế",
      title: "Vẻ Đẹp Bất Tận Không Tàn Phai",
      description:
        "Từng cánh hoa được tạo hình công phu với độ chân thực cao, tỏa hương nhẹ nhàng mang lại cảm giác thư thái.",
      zaloLabel: "Xem mẫu hoa sáp qua Zalo",
    },
    carouselTitle: "Quà tặng hoa sáp nổi bật",
    featuredIds: ["p15", "p16"],
    carouselIds: ["p17", "p18", "p19", "p20", "p21"],
  },
};

export const collectionTeaser = {
  eyebrow: "Mira Tylia Curations",
  title: "Bộ Sưu Tập Nổi Bật",
  intro:
    "Những sản phẩm được yêu thích nhất từ cả ba không gian — phù hợp làm quà tặng và tôn vinh những dịp đặc biệt.",
  productIds: ["p22", "p23", "p24", "p25", "p26", "p27"],
};

export const aboutTeaser = {
  image: "/mock/cua-hang.jpg",
  imageAlt: "Không gian cửa hàng với kệ gỗ sáng màu, chai nước hoa và bình hoa tươi",
  quote: "Nơi hương thơm và sắc hoa trở thành ngôn ngữ của sự thư thái.",
  eyebrow: "Về Mira Tylia",
  title: "Triết lý “Luxury Nature” — tinh tế từ thiên nhiên",
  description:
    "Sinh ra từ tình yêu với biển và thiên nhiên nguyên bản, Mira Tylia mong muốn mỗi mùi hương và mỗi nhành hoa đều là một món quà tinh tế, mang lại cảm giác thư thái cho người nhận.",
  values: [
    { icon: "leaf", title: "Tự nhiên", text: "Hoa tươi tuyển chọn mỗi ngày, hoa sáp tỏa hương dịu nhẹ bền lâu." },
    { icon: "sparkles", title: "Tinh tế", text: "Phối màu tối giản, thiết kế theo cảm hứng nghỉ dưỡng biển." },
    { icon: "heart", title: "Tận tâm", text: "Tư vấn 1:1 qua Zalo, gửi ảnh thực tế trước khi giao." },
  ] as const,
};

export const zaloCta = {
  badge: "Tư vấn 1:1 qua Zalo",
  titleLine1: "Cần tư vấn chọn sản phẩm phù hợp?",
  titleLine2: "Nhắn ngay cho chúng tôi",
  description:
    "Chúng tôi sẵn sàng gửi ảnh thực tế tại cửa hàng, tư vấn mùi hương hợp sở thích và phối quà theo yêu cầu riêng của bạn.",
  trust: ["Ảnh thực tế trước khi giao", "Tư vấn nhanh qua Zalo", "Giao tận nơi"],
};
