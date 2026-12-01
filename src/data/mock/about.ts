/**
 * DỮ LIỆU MẪU trang Về chúng tôi & Liên hệ (mốc A).
 * ⚠️ Câu chuyện thương hiệu dưới đây là nội dung mẫu chung chung — chủ shop cần cung cấp câu chuyện thật
 * (năm thành lập, người sáng lập, cột mốc...). Bản Stitch có dòng thời gian 2019–2025 và các con số cam kết,
 * nhưng đó là thông tin chưa được xác nhận nên KHÔNG đưa lên.
 */

export const aboutContent = {
  hero: {
    image: "/mock/cua-hang.jpg",
    imageAlt: "Không gian cửa hàng sáng nắng với kệ nước hoa và bình hoa tươi",
    eyebrow: "Về Mira Tylia",
    title: "Khởi nguồn từ biển xanh & sắc hoa thiên nhiên",
    text: "Mira Tylia là nơi giao thoa giữa nghệ thuật mùi hương và vẻ đẹp của hoa — một không gian để bạn tìm món quà tinh tế cho người thương, hay cho chính mình.",
  },
  story: {
    eyebrow: "Câu chuyện của chúng tôi",
    title: "Đánh thức mọi giác quan",
    paragraphs: [
      "Giữa nhịp sống vội vã, chúng tôi tìm về sự thư thái của biển và thiên nhiên. Từ cảm hứng đó, Mira Tylia tuyển chọn những mùi hương, những đóa hoa và những món quà mang lại cảm giác bình yên cho người nhận.",
      "Chúng tôi không chỉ bán sản phẩm — mỗi lựa chọn đều được tư vấn riêng qua Zalo, để bạn tìm được mùi hương hợp khí chất và mẫu hoa đúng với thông điệp muốn gửi gắm.",
    ],
    quote: "Không bán hàng đại trà — chúng tôi kết nối với bạn bằng sự chân thành và am hiểu từng sản phẩm.",
    images: [
      { src: "/mock/chu-de-nuoc-hoa.jpg", alt: "Chai nước hoa trên cát trắng", label: "Nước hoa tuyển chọn" },
      { src: "/mock/chu-de-hoa-tuoi.jpg", alt: "Nghệ nhân cắm hoa tươi", label: "Hoa tươi cắm thủ công" },
    ],
  },
  values: [
    { icon: "leaf", title: "Tinh khiết & tự nhiên", text: "Hoa tươi tuyển chọn mỗi ngày, hoa sáp tỏa hương dịu nhẹ, mùi hương lấy cảm hứng từ thiên nhiên." },
    { icon: "hand", title: "Thủ công tỉ mỉ", text: "Từng bó hoa, hộp quà được cắm và đóng gói thủ công theo yêu cầu riêng của khách." },
    { icon: "waves", title: "Trải nghiệm thư thái", text: "Mang hơi thở nghỉ dưỡng biển vào từng chi tiết: ruy băng, giấy lụa, tông màu ấm dịu." },
    { icon: "message", title: "Tận tâm 1:1", text: "Mỗi khách hàng được tư vấn riêng qua Zalo — từ chọn mùi hương đến phối quà." },
  ] as const,
  gallery: [
    { src: "/mock/cua-hang.jpg", alt: "Không gian trưng bày", label: "Không gian trưng bày" },
    { src: "/mock/binh-hoa-gom-vinh-xanh.jpg", alt: "Góc hoa tươi", label: "Góc hoa tươi" },
    { src: "/mock/khay-hoa-sap-phong-khach.jpg", alt: "Góc hoa sáp", label: "Góc hoa sáp & quà tặng" },
  ],
};

/** Các bước đặt hàng qua Zalo — hiển thị ở trang Liên hệ. */
export const orderSteps = [
  { title: "Chọn sản phẩm", text: "Xem sản phẩm trên website, chọn dung tích / phiên bản bạn thích." },
  { title: "Bấm nút Zalo", text: "Lời nhắn kèm tên sản phẩm được sao chép sẵn — dán vào ô chat Zalo của cửa hàng." },
  { title: "Nhận tư vấn & xác nhận", text: "Cửa hàng tư vấn, gửi ảnh thực tế, báo giá và xác nhận đơn hàng với bạn." },
  { title: "Nhận hàng", text: "Giao tận nơi theo lịch hẹn, hoặc ghé cửa hàng để nhận trực tiếp." },
];
