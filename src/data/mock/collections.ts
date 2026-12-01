/**
 * DỮ LIỆU MẪU bộ sưu tập (mốc A) — admin tự chọn sản phẩm (quyết định giai đoạn 3).
 * Mốc B/C: bảng `collections` + `collection_products`.
 */
import type { Collection } from "@/types/catalog";

export const mockCollections: Collection[] = [
  {
    id: "c1",
    slug: "huong-bien-mua-he",
    name: "Hương Biển Mùa Hè",
    eyebrow: "Bộ sưu tập mùa hè",
    description:
      "Cam bergamot, muối biển sảng khoái cùng cẩm tú cầu lam sương và hoa sáp xanh đại dương — mang hơi thở biển vào không gian của bạn.",
    imageUrl: "/mock/hero-bien.jpg",
    highlights: ["Hương muối biển & cam", "Cẩm tú cầu lam sương", "Hoa sáp xanh đại dương"],
    productIds: ["p03", "p04", "p02", "p30", "p11", "p35", "p20"],
  },
  {
    id: "c2",
    slug: "qua-tang-tinh-yeu",
    name: "Quà Tặng Tình Yêu",
    eyebrow: "Kỷ niệm & lễ tình nhân",
    description:
      "Hộp hoa nhung, hoa sáp vĩnh cửu và những mùi hương quyến rũ — món quà trọn vẹn cho ngày kỷ niệm, sinh nhật hay 8/3, 20/10.",
    imageUrl: "/mock/hop-hoa-nhung-velvet-rose.jpg",
    highlights: ["Hộp hoa nhung", "Hoa sáp vĩnh cửu", "Nước hoa quyến rũ"],
    productIds: ["p24", "p13", "p15", "p17", "p26", "p31", "p08"],
  },
  {
    id: "c3",
    slug: "hoa-sap-khong-gian-song",
    name: "Hoa Sáp & Không Gian Sống",
    eyebrow: "Trang trí nội thất",
    description:
      "Lồng kính hoa sáp, khay hoa để bàn tỏa hương dịu nhẹ — giữ vẻ đẹp bền lâu cho phòng khách, phòng ngủ và góc làm việc.",
    imageUrl: "/mock/khay-hoa-sap-phong-khach.jpg",
    highlights: ["Lồng kính & khay để bàn", "Hương thơm dịu nhẹ", "Bền màu nhiều năm"],
    productIds: ["p18", "p19", "p43", "p16", "p15", "p09"],
  },
  {
    id: "c4",
    slug: "qua-tang-doanh-nghiep",
    name: "Quà Tặng Doanh Nghiệp & Sự Kiện",
    eyebrow: "Khai trương · Đối tác · Sự kiện",
    description:
      "Lẵng hoa khai trương, bình hoa bàn tiệc và bộ quà tặng sang trọng — đặt theo số lượng và yêu cầu riêng qua Zalo.",
    imageUrl: "/mock/lang-khai-truong-ocean-breeze.jpg",
    highlights: ["Lẵng hoa khai trương", "Hoa bàn tiệc & sự kiện", "Quà tặng đối tác"],
    productIds: ["p39", "p40", "p14", "p21", "p25", "p12"],
  },
];
