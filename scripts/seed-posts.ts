/**
 * Nạp các bài Cẩm nang soạn sẵn (9 bài, đủ 4 chuyên mục).
 *
 *   npm run db:seed-posts
 *
 * - Chỉ THÊM bài có đường dẫn (slug) chưa tồn tại — không sửa, không ghi đè bài admin đã viết/sửa.
 *   Bài đã bị xóa hẳn khỏi thùng rác sẽ được thêm lại nếu chạy lại lệnh.
 * - Ảnh lấy từ /public/mock. Admin đổi ảnh thật, sửa nội dung hoặc xóa trong Admin → Cẩm nang.
 * - Có bài mới → tự `pm2 reload` website (làm mới cache) rồi mở trước từng bài mới, vì lượt mở ĐẦU TIÊN của một
 *   đường dẫn chưa có lúc build chỉ nhận trang tạm "Không tìm thấy". Tên app pm2: biến PM2_APP_NAME
 *   (mặc định "miratylia", xem deploy/ecosystem.config.cjs). Thêm `-- --no-reload` để bỏ qua bước này.
 */
import { execFileSync } from "node:child_process";
import pg from "pg";
import type { RichNode } from "@/lib/blog/render";
import { loadEnv } from "./env.mjs";

loadEnv();

// ---------------------------------------------------------------------------
// Hàm dựng nội dung (cùng định dạng JSON với trình soạn thảo Tiptap)
// ---------------------------------------------------------------------------
type Inline = string | RichNode;
const t = (x: Inline): RichNode => (typeof x === "string" ? { type: "text", text: x } : x);
const p = (...parts: Inline[]): RichNode => ({ type: "paragraph", content: parts.map(t) });
const b = (text: string): RichNode => ({ type: "text", text, marks: [{ type: "bold" }] });
const a = (text: string, href: string): RichNode => ({ type: "text", text, marks: [{ type: "link", attrs: { href } }] });
const h2 = (text: string): RichNode => ({ type: "heading", attrs: { level: 2 }, content: [t(text)] });
const h3 = (text: string): RichNode => ({ type: "heading", attrs: { level: 3 }, content: [t(text)] });
const ul = (...items: (Inline | Inline[])[]): RichNode => ({
  type: "bulletList",
  content: items.map((it) => ({ type: "listItem", content: [Array.isArray(it) ? p(...it) : p(it)] })),
});
const ol = (...items: (Inline | Inline[])[]): RichNode => ({ ...ul(...items), type: "orderedList" });
const quote = (text: string): RichNode => ({ type: "blockquote", content: [p(text)] });
const img = (src: string, caption: string): RichNode => ({ type: "image", attrs: { src, alt: caption, title: caption } });
const doc = (...content: RichNode[]): RichNode => ({ type: "doc", content });
const zaloCta = (lead: string) => p(lead, " ", b("Nhắn Mira Tylia qua Zalo"), " để được tư vấn miễn phí và xem ảnh thực tế tại cửa hàng.");

type Sample = {
  title: string;
  slug: string;
  category: "nuoc-hoa" | "hoa-tuoi" | "hoa-sap" | "qua-tang";
  excerpt: string;
  cover: string;
  coverAlt: string;
  seoDescription: string;
  daysAgo: number;
  content: RichNode;
};

const samples: Sample[] = [
  // -------------------------------------------------------------------------
  // NƯỚC HOA
  // -------------------------------------------------------------------------
  {
    title: "Cách xịt nước hoa thơm lâu cả ngày: 6 bí quyết đơn giản",
    slug: "cach-xit-nuoc-hoa-thom-lau",
    category: "nuoc-hoa",
    excerpt: "Xịt đúng điểm, đúng lượng và bảo quản đúng cách giúp mùi hương bám lâu hơn mà không bị gắt.",
    cover: "/mock/chu-de-nuoc-hoa.jpg",
    coverAlt: "Chai nước hoa trên bàn trang điểm",
    seoDescription: "6 bí quyết xịt nước hoa thơm lâu cả ngày: dưỡng ẩm da, xịt vào điểm mạch đập, không chà cổ tay và bảo quản nước hoa đúng cách.",
    daysAgo: 1,
    content: doc(
      p("Bạn vừa sở hữu một chai nước hoa yêu thích nhưng mùi hương chỉ thoảng qua vài tiếng? Độ lưu hương phụ thuộc vào nồng độ tinh dầu, làn da và cả thói quen sử dụng. Chỉ cần thay đổi vài điều nhỏ, hương thơm sẽ ở bên bạn lâu hơn rất nhiều."),
      h2("1. Xịt lên da vừa được dưỡng ẩm"),
      p("Da khô giữ mùi kém vì tinh dầu bay hơi nhanh. Sau khi tắm, thoa một lớp kem dưỡng ", b("không mùi"), " rồi mới xịt nước hoa — mùi hương sẽ bám chắc và tỏa đều hơn."),
      h2("2. Chọn đúng điểm mạch đập"),
      p("Những vùng ấm trên cơ thể giúp mùi hương lan tỏa tự nhiên suốt ngày:"),
      ul("Cổ tay và hai bên cổ", "Phía sau dái tai", "Khuỷu tay trong", "Sau đầu gối (khi mặc váy)"),
      h2("3. Đừng chà hai cổ tay vào nhau"),
      quote("Ma sát làm nóng da và phá vỡ lớp hương đầu, khiến mùi nhanh bay và lệch đi so với thiết kế của nhà hương."),
      p("Hãy xịt rồi để nước hoa tự khô trên da trong khoảng 30 giây."),
      h2("4. Xịt nhẹ lên tóc và quần áo"),
      p("Tóc và sợi vải giữ mùi rất tốt. Xịt từ khoảng cách 20–30 cm để hương phủ đều; tránh xịt trực tiếp lên vải lụa sáng màu vì có thể để lại vết."),
      img("/mock/aqua-celestia-forte.jpg", "Hương cam chanh tươi mát hợp với ngày hè"),
      h2("5. Chọn nồng độ phù hợp với thời gian sử dụng"),
      p("Nếu cần thơm từ sáng đến tối, hãy ưu tiên ", b("Eau de Parfum (EDP)"), " thay vì Eau de Toilette. Đọc thêm bài ", a("EDP, EDT, Parfum khác nhau thế nào", "/cam-nang/edp-edt-parfum-khac-nhau-the-nao"), " để chọn đúng."),
      h2("6. Bảo quản nơi khô, tối và mát"),
      p("Ánh nắng và nhiệt độ cao làm nước hoa nhanh biến mùi. Cất chai trong hộp, tránh để trong nhà tắm hay trên xe ô tô, và luôn đậy nắp sau khi dùng."),
      zaloCta("Cần gợi ý mùi hương hợp cá tính?"),
    ),
  },
  {
    title: "EDP, EDT, Parfum khác nhau thế nào? Hiểu để chọn đúng nước hoa",
    slug: "edp-edt-parfum-khac-nhau-the-nao",
    category: "nuoc-hoa",
    excerpt: "Cùng một mùi hương nhưng mỗi nồng độ cho độ lưu hương và độ tỏa khác nhau. Đây là cách phân biệt nhanh.",
    cover: "/mock/santal-33-eau-de-parfum.jpg",
    coverAlt: "Chai nước hoa Eau de Parfum",
    seoDescription: "Phân biệt Parfum, Eau de Parfum (EDP), Eau de Toilette (EDT) và Eau de Cologne: nồng độ tinh dầu, độ lưu hương và cách chọn phù hợp.",
    daysAgo: 4,
    content: doc(
      p("Khi chọn nước hoa, bạn thường thấy các ký hiệu như Parfum, EDP hay EDT trên vỏ chai. Đây là cách các nhà hương cho biết ", b("nồng độ tinh dầu"), " — yếu tố quyết định mùi hương bền và đậm đến đâu."),
      h2("Bảng phân biệt nhanh"),
      ul(
        [b("Parfum (Extrait de Parfum): "), "khoảng 20–30% tinh dầu, lưu hương rất lâu, mùi sâu và sang trọng."],
        [b("Eau de Parfum (EDP): "), "khoảng 15–20%, lưu hương tốt, phù hợp dùng cả ngày."],
        [b("Eau de Toilette (EDT): "), "khoảng 5–15%, nhẹ nhàng, tươi mát, hợp đi làm và thời tiết nóng."],
        [b("Eau de Cologne (EDC): "), "khoảng 2–5%, rất nhẹ, thích hợp xịt sau khi tắm hoặc tập thể thao."],
      ),
      p("Con số chỉ mang tính tham khảo — độ lưu hương thực tế còn phụ thuộc vào thành phần mùi (hương gỗ, xạ hương thường bền hơn hương cam chanh) và làn da mỗi người."),
      h2("Nên chọn loại nào?"),
      h3("Đi làm, khí hậu nóng ẩm"),
      p("EDT hoặc EDP có hương tươi, nhẹ sẽ dễ chịu cho cả bạn và người xung quanh."),
      h3("Buổi tối, sự kiện, hẹn hò"),
      p("EDP hoặc Parfum với hương gỗ, hoa trắng, vani giúp bạn nổi bật và để lại dấu ấn."),
      h3("Mua làm quà"),
      p("EDP là lựa chọn an toàn: đủ bền, đủ sang và dễ dùng hằng ngày."),
      img("/mock/tam-dao-eau-de-parfum.jpg", "Hương gỗ trầm ấm, bền mùi"),
      p("Xem các mẫu đang có tại ", a("bộ sưu tập nước hoa của Mira Tylia", "/nuoc-hoa"), "."),
      zaloCta("Chưa biết nên chọn nồng độ nào?"),
    ),
  },
  {
    title: "Nốt hương đầu, giữa, cuối là gì? Bí quyết thử nước hoa không bị “say mùi”",
    slug: "not-huong-dau-giua-cuoi-la-gi",
    category: "nuoc-hoa",
    excerpt: "Mùi bạn ngửi ở giây đầu tiên chưa phải là mùi thật sự của chai nước hoa. Hiểu tháp hương để chọn đúng.",
    cover: "/mock/philosykos-eau-de-parfum.jpg",
    coverAlt: "Chai nước hoa và nguyên liệu tạo hương",
    seoDescription: "Tháp hương nước hoa gồm nốt đầu, nốt giữa và nốt cuối. Cách thử nước hoa đúng để chọn được mùi hương hợp với bạn.",
    daysAgo: 12,
    content: doc(
      p("Mỗi chai nước hoa được thiết kế như một bản nhạc có ba đoạn, gọi là ", b("tháp hương"), ". Mùi hương thay đổi dần theo thời gian trên da."),
      h2("Nốt hương đầu (Top notes)"),
      p("Xuất hiện ngay khi xịt và bay hơi sau khoảng 5–15 phút. Thường là cam chanh, bergamot, thảo mộc — tươi và nổi bật để gây ấn tượng đầu tiên."),
      h2("Nốt hương giữa (Heart notes)"),
      p("Là “trái tim” của mùi hương, rõ nét sau 15 phút đến vài giờ: hoa hồng, nhài, oải hương, gia vị…"),
      h2("Nốt hương cuối (Base notes)"),
      p("Đọng lại lâu nhất trên da và quần áo: gỗ đàn hương, tuyết tùng, xạ hương, hổ phách, vani. Đây mới là mùi người khác nhớ về bạn."),
      h2("Cách thử nước hoa đúng"),
      ol(
        "Xịt lên da (cổ tay) thay vì chỉ ngửi trên giấy thử.",
        "Chờ ít nhất 15–30 phút rồi mới đánh giá mùi.",
        "Mỗi lần chỉ thử tối đa 3 mùi để mũi không bị “say”.",
        "Ngửi hạt cà phê hoặc chính áo của bạn để “làm sạch” khứu giác giữa các lần thử.",
      ),
      quote("Đừng quyết định chỉ dựa vào mùi ở giây đầu tiên — hãy để nước hoa “kể hết câu chuyện” trên da bạn."),
      zaloCta("Muốn được gợi ý mùi hương theo sở thích?"),
    ),
  },

  // -------------------------------------------------------------------------
  // HOA TƯƠI
  // -------------------------------------------------------------------------
  {
    title: "5 cách giữ hoa tươi lâu trong mùa nóng",
    slug: "cach-giu-hoa-tuoi-lau",
    category: "hoa-tuoi",
    excerpt: "Cắt cành đúng cách, thay nước thường xuyên và đặt bình hoa đúng chỗ giúp hoa tươi thêm vài ngày.",
    cover: "/mock/chu-de-hoa-tuoi.jpg",
    coverAlt: "Bó hoa tươi cắm trong bình",
    seoDescription: "5 cách giữ hoa tươi lâu trong mùa nóng: cắt vát gốc, thay nước mỗi ngày, tỉa lá ngập nước, tránh nắng và trái cây chín.",
    daysAgo: 6,
    content: doc(
      p("Một bó hoa đẹp xứng đáng được tươi lâu nhất có thể. Dưới đây là những bước đơn giản Mira Tylia vẫn áp dụng mỗi ngày tại cửa hàng."),
      h2("1. Cắt vát gốc dưới vòi nước"),
      p("Dùng kéo sắc cắt chéo 45° khoảng 2–3 cm ở gốc, tốt nhất là cắt ngay dưới vòi nước chảy để bọt khí không chặn mạch dẫn nước."),
      h2("2. Thay nước mỗi ngày"),
      p("Nước sạch, mát giúp hạn chế vi khuẩn. Mỗi lần thay nước, rửa sạch bình và cắt lại gốc một chút."),
      h2("3. Tỉa bỏ lá ngập nước"),
      p("Lá nằm dưới mặt nước sẽ nhanh thối và làm nước đục. Hãy tỉa sạch phần lá này trước khi cắm."),
      h2("4. Tránh nắng, quạt và trái cây chín"),
      p("Đặt bình hoa nơi thoáng mát, tránh ánh nắng trực tiếp, gió quạt thổi thẳng và đĩa trái cây — khí ethylene từ trái cây chín khiến hoa mau tàn."),
      img("/mock/bo-hoa-morning-dew.jpg", "Hoa tươi đặt nơi thoáng mát sẽ giữ màu lâu hơn"),
      h2("5. Mẹo riêng cho từng loại hoa"),
      ul(
        [b("Hoa hồng: "), "bóc bớt cánh ngoài bị dập, cắm nước ngập khoảng 2/3 cành."],
        [b("Tulip: "), "dùng nước lạnh, cắm thấp; tulip vẫn tiếp tục dài ra sau khi cắm."],
        [b("Cẩm tú cầu: "), "phun sương lên cánh hoa, ngâm cả bông vào nước mát nếu thấy héo."],
      ),
      p("Xem thêm các mẫu ", a("hoa tươi theo mùa", "/hoa-tuoi"), " tại Mira Tylia."),
      zaloCta("Cần đặt hoa giao trong ngày?"),
    ),
  },
  {
    title: "Ý nghĩa màu hoa hồng: chọn đúng màu cho từng dịp tặng",
    slug: "y-nghia-mau-hoa-hong",
    category: "hoa-tuoi",
    excerpt: "Đỏ, hồng, trắng, vàng hay cam — mỗi sắc hồng gửi gắm một thông điệp riêng. Chọn đúng để món quà thêm trọn vẹn.",
    cover: "/mock/hop-hoa-hong-david-austin.jpg",
    coverAlt: "Hộp hoa hồng David Austin",
    seoDescription: "Ý nghĩa các màu hoa hồng đỏ, hồng, trắng, vàng, cam và gợi ý chọn màu hoa hồng phù hợp cho sinh nhật, kỷ niệm, cảm ơn.",
    daysAgo: 15,
    content: doc(
      p("Hoa hồng là loài hoa được tặng nhiều nhất, nhưng không phải ai cũng biết mỗi màu hồng mang một lời nhắn khác nhau."),
      h2("Hồng đỏ — tình yêu nồng nàn"),
      p("Lựa chọn kinh điển cho người yêu, vợ chồng, ngày kỷ niệm và Valentine."),
      h2("Hồng phấn — dịu dàng, biết ơn"),
      p("Phù hợp tặng mẹ, cô giáo, bạn bè hay đồng nghiệp — tinh tế mà không quá “tình cảm”."),
      h2("Hồng trắng — thuần khiết, khởi đầu mới"),
      p("Thường xuất hiện trong hoa cưới và những dịp trang trọng, thể hiện sự chân thành."),
      h2("Hồng vàng — niềm vui, tình bạn"),
      p("Mang năng lượng tươi sáng, hợp chúc mừng sinh nhật bạn bè hay tân gia."),
      h2("Hồng cam — nhiệt huyết, ngưỡng mộ"),
      p("Một cách nói “mình rất ấn tượng với bạn” — hợp chúc mừng thành công, thăng chức."),
      img("/mock/hop-hoa-nhung-velvet-rose.jpg", "Hồng đỏ nhung cho những dịp đặc biệt"),
      h2("Số lượng bông cũng có ý nghĩa"),
      ul("1 bông: tình yêu duy nhất", "9 bông: mong được bên nhau dài lâu", "11 bông: trân trọng người nhận", "99 bông: tình yêu trọn vẹn"),
      zaloCta("Muốn phối bó hồng theo màu yêu thích của người nhận?"),
    ),
  },

  // -------------------------------------------------------------------------
  // HOA SÁP
  // -------------------------------------------------------------------------
  {
    title: "Hoa sáp là gì? 5 điều nên biết trước khi mua",
    slug: "hoa-sap-la-gi",
    category: "hoa-sap",
    excerpt: "Đẹp như hoa thật, có mùi thơm dịu và giữ màu nhiều năm — vì sao hoa sáp ngày càng được chọn làm quà?",
    cover: "/mock/chu-de-hoa-sap.jpg",
    coverAlt: "Bó hoa sáp nhiều màu",
    seoDescription: "Hoa sáp là gì, có bền không, có thơm không? 5 điều nên biết về hoa sáp và so sánh với hoa tươi trước khi chọn mua làm quà.",
    daysAgo: 3,
    content: doc(
      p("Hoa sáp là hoa được tạo hình thủ công từ chất liệu sáp mềm, mô phỏng chân thực từng cánh hoa, thường được tạo mùi thơm nhẹ. Đây là lựa chọn được nhiều người yêu thích khi muốn một món quà đẹp lâu."),
      h2("1. Giữ màu nhiều năm"),
      p("Được bảo quản đúng cách, hoa sáp có thể đẹp ", b("từ 3–5 năm"), " — không héo, không cần thay nước."),
      h2("2. Có mùi thơm dịu nhẹ"),
      p("Nhiều mẫu hoa sáp được tạo hương, giúp không gian thoang thoảng dễ chịu. Mùi sẽ nhạt dần theo thời gian."),
      h2("3. Không cần chăm sóc"),
      p("Phù hợp với người bận rộn, văn phòng làm việc hoặc tặng người lớn tuổi."),
      h2("4. Không dùng để tắm hay rửa"),
      quote("Hoa sáp dùng để trang trí và tạo hương — tránh để hoa tiếp xúc với nước để giữ dáng cánh hoa."),
      h2("5. Nhiều kiểu dáng"),
      p("Từ bó hoa, hộp tròn, lồng kính có đèn LED đến khay để bàn — dễ chọn theo dịp và ngân sách."),
      img("/mock/long-kinh-hoa-sap-den-led.jpg", "Lồng kính hoa sáp có đèn LED"),
      h2("Hoa sáp hay hoa tươi?"),
      ul(
        [b("Chọn hoa tươi "), "khi cần cảm xúc tức thì: sinh nhật, cầu hôn, khai trương."],
        [b("Chọn hoa sáp "), "khi muốn món quà lưu giữ lâu: kỷ niệm, tặng mẹ, trang trí nhà."],
      ),
      p("Xem các mẫu ", a("hoa sáp tại Mira Tylia", "/hoa-sap"), "."),
      zaloCta("Cần tư vấn mẫu hoa sáp theo dịp?"),
    ),
  },
  {
    title: "Cách bảo quản hoa sáp luôn bền màu, như mới",
    slug: "cach-bao-quan-hoa-sap",
    category: "hoa-sap",
    excerpt: "Tránh ẩm, tránh nắng và lau bụi đúng cách — vài thói quen nhỏ giúp hoa sáp đẹp nhiều năm.",
    cover: "/mock/hoa-sap-hong-champagne.jpg",
    coverAlt: "Hoa sáp hồng champagne",
    seoDescription: "Hướng dẫn bảo quản hoa sáp bền màu: tránh nước và độ ẩm, tránh nắng trực tiếp, làm sạch bụi đúng cách và giữ mùi thơm lâu hơn.",
    daysAgo: 9,
    content: doc(
      p("Hoa sáp bền hơn hoa tươi rất nhiều, nhưng để luôn đẹp như ngày đầu nhận, bạn nên lưu ý vài điều sau."),
      h2("Tránh nước và nơi ẩm"),
      p("Không đặt hoa sáp trong nhà tắm, gần bồn rửa hay cửa sổ hay bị mưa hắt. Độ ẩm cao làm cánh hoa mềm và mất dáng."),
      h2("Tránh ánh nắng trực tiếp và nguồn nhiệt"),
      p("Nắng gắt làm phai màu, nhiệt độ cao có thể làm cánh hoa biến dạng. Tránh đặt hoa trên ô tô hoặc gần bếp, máy sưởi."),
      h2("Làm sạch bụi nhẹ nhàng"),
      ol(
        "Dùng cọ trang điểm mềm phủi nhẹ từng cánh.",
        "Hoặc dùng máy sấy tóc ở chế độ gió mát, để cách xa khoảng 30 cm.",
        "Không lau bằng khăn ướt.",
      ),
      img("/mock/khay-hoa-sap-phong-khach.jpg", "Khay hoa sáp trang trí phòng khách"),
      h2("Giữ mùi thơm lâu hơn"),
      p("Mùi hương tự nhiên của hoa sáp nhạt dần theo thời gian. Bạn có thể nhỏ vài giọt tinh dầu yêu thích vào phần đế hoặc giấy gói (không nhỏ trực tiếp lên cánh hoa)."),
      h2("Lồng kính và hộp có nắp"),
      p("Mẫu hoa sáp trong lồng kính hoặc hộp có nắp được bảo vệ khỏi bụi và ẩm tốt nhất — rất hợp để trưng bày lâu dài."),
      zaloCta("Cần tư vấn chọn mẫu hoa sáp dễ bảo quản?"),
    ),
  },

  // -------------------------------------------------------------------------
  // QUÀ TẶNG
  // -------------------------------------------------------------------------
  {
    title: "Gợi ý quà tặng 20/10 tinh tế cho mẹ, vợ và người thương",
    slug: "goi-y-qua-tang-20-10",
    category: "qua-tang",
    excerpt: "Nước hoa, hoa tươi hay hoa sáp — chọn món quà nào để ngày 20/10 thật trọn vẹn?",
    cover: "/mock/bo-qua-tang-mira-tylia.jpg",
    coverAlt: "Bộ quà tặng Mira Tylia",
    seoDescription: "Gợi ý quà 20/10 ý nghĩa cho mẹ, vợ, người yêu và đồng nghiệp: nước hoa, hoa tươi, hoa sáp và hộp quà phối sẵn.",
    daysAgo: 20,
    content: doc(
      p("Mỗi người phụ nữ có một gu riêng. Một món quà tinh tế không cần quá đắt — chỉ cần đúng với người nhận và được chuẩn bị bằng sự quan tâm."),
      h2("Tặng mẹ: hoa sáp bền đẹp"),
      p("Hoa sáp giữ màu nhiều năm, không cần chăm sóc — món quà để mẹ ngắm mỗi ngày và nhớ đến bạn."),
      h2("Tặng vợ: nước hoa kèm bó hoa nhỏ"),
      p("Một chai nước hoa hợp phong cách đi cùng bó hoa nhỏ là set quà không bao giờ lỗi mốt. Xem thêm ", a("cách chọn nồng độ nước hoa", "/cam-nang/edp-edt-parfum-khac-nhau-the-nao"), "."),
      h2("Tặng người yêu: hộp quà phối sẵn"),
      p("Hộp quà phối hoa, nến thơm và thiệp viết tay giúp bạn trao gửi trọn vẹn cảm xúc."),
      h2("Tặng đồng nghiệp: hoa nhỏ xinh"),
      p("Một bó hoa nhỏ hoặc hộp hoa sáp mini vừa lịch sự, vừa dễ đặt trên bàn làm việc."),
      img("/mock/bo-qua-tang-sanctuary-gift-set.jpg", "Hộp quà phối sẵn cho ngày đặc biệt"),
      h2("Mẹo nhỏ để món quà thêm ý nghĩa"),
      ul("Viết vài dòng thiệp tay, dù ngắn.", "Chọn màu hoa theo màu người nhận yêu thích.", "Đặt sớm 1–2 ngày để có mẫu đẹp và giao đúng giờ."),
      p("Mira Tylia nhận phối quà theo yêu cầu và ", b("gửi ảnh thực tế trước khi giao"), "."),
      zaloCta("Cần gợi ý quà theo ngân sách?"),
    ),
  },
  {
    title: "Chọn lẵng hoa khai trương sang trọng: những điều cần lưu ý",
    slug: "chon-lang-hoa-khai-truong",
    category: "qua-tang",
    excerpt: "Kích thước, màu sắc, lời chúc trên băng rôn và thời gian giao — chuẩn bị đúng để lẵng hoa khai trương thật chỉn chu.",
    cover: "/mock/lang-khai-truong-ocean-breeze.jpg",
    coverAlt: "Lẵng hoa khai trương",
    seoDescription: "Kinh nghiệm chọn lẵng hoa khai trương sang trọng: chọn kích thước, màu sắc, viết lời chúc trên băng rôn và đặt giao đúng giờ.",
    daysAgo: 25,
    content: doc(
      p("Lẵng hoa khai trương là lời chúc mừng đầu tiên đối tác, bạn bè nhìn thấy trong ngày trọng đại. Một lẵng hoa đẹp, chỉn chu sẽ thay bạn nói lên sự trân trọng."),
      h2("Chọn kích thước theo không gian"),
      ul(
        [b("Cửa hàng nhỏ, văn phòng: "), "kệ 1 tầng hoặc lẵng để bàn."],
        [b("Showroom, nhà hàng: "), "kệ 2 tầng để nổi bật ở lối vào."],
      ),
      h2("Màu sắc tươi sáng, rực rỡ"),
      p("Tông vàng, cam, đỏ mang cảm giác hưng thịnh; tông trắng – xanh mang vẻ thanh lịch, hiện đại. Bạn có thể chọn theo màu nhận diện thương hiệu của người nhận."),
      h2("Viết lời chúc trên băng rôn"),
      p("Ngắn gọn, rõ tên người gửi. Ví dụ:"),
      quote("Chúc mừng khai trương — Hồng phát, vạn sự như ý! Kính tặng: Công ty ABC"),
      h2("Giao đúng giờ"),
      p("Nên đặt trước ít nhất 1 ngày và hẹn giao ", b("trước giờ khai trương 1–2 tiếng"), " để lẵng hoa có mặt kịp lúc cắt băng."),
      img("/mock/lang-hoa-dai-tiec-serenity.jpg", "Lẵng hoa tông trắng xanh thanh lịch"),
      zaloCta("Cần đặt lẵng hoa khai trương giao tận nơi?"),
    ),
  },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL (xem .env.example).");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    let added = 0;
    const newSlugs: string[] = [];
    for (const s of samples) {
      // Chỉ thêm khi chưa có bài (chưa xóa) dùng slug này → không đụng tới bài admin đã sửa.
      const res = await client.query(
        `insert into posts (title, slug, category, excerpt, cover_url, cover_alt, content, status, published_at, seo_description)
         select $1, $2, $3, $4, $5, $6, $7, 'published', now() - make_interval(days => $8), $9
         where not exists (select 1 from posts where slug = $2 and deleted_at is null)`,
        [s.title, s.slug, s.category, s.excerpt, s.cover, s.coverAlt, JSON.stringify(s.content), s.daysAgo, s.seoDescription],
      );
      if (res.rowCount) {
        added++;
        newSlugs.push(s.slug);
        console.log(`+ ${s.title}`);
      } else console.log(`= Đã có: ${s.slug}`);
    }
    console.log(`Đã thêm ${added}/${samples.length} bài viết.`);
    if (added > 0 && !process.argv.includes("--no-reload")) await reloadAndWarm(newSlugs);
  } finally {
    await client.end();
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Khởi động lại website (xóa cache bài viết) rồi mở trước các trang bài mới. */
async function reloadAndWarm(slugs: string[]) {
  const app = process.env.PM2_APP_NAME || "miratylia";
  try {
    execFileSync("pm2", ["reload", app], { stdio: "inherit" });
  } catch {
    console.log(`\nKhông chạy được "pm2 reload ${app}". Nếu website đang chạy: khởi động lại website rồi mở từng bài mới 2 lần.`);
    return;
  }
  const base = (process.env.SITE_URL || "https://miratylia.com").replace(/\/+$/, "");
  // Chờ website chạy lại (tối đa ~30 giây).
  for (let i = 0; i < 30; i++) {
    const ok = await fetch(`${base}/cam-nang`).then((r) => r.ok, () => false);
    if (ok) break;
    await sleep(1000);
  }
  const paths = [...slugs.map((s) => `/cam-nang/${s}`), "/cam-nang/chuyen-muc/nuoc-hoa", "/cam-nang/chuyen-muc/hoa-tuoi",
    "/cam-nang/chuyen-muc/hoa-sap", "/cam-nang/chuyen-muc/qua-tang", "/sitemap.xml"];
  for (const path of paths) {
    for (let i = 0; i < 3; i++) {
      await fetch(`${base}${path}`, { headers: { "user-agent": "MiraTylia-warmup" } }).catch(() => {});
      await sleep(500);
    }
  }
  console.log(`Đã làm mới website và mở trước ${slugs.length} bài mới trên ${base}.`);
}

export { samples };

// Chỉ chạy khi gọi trực tiếp (npm run db:seed-posts), không chạy khi file được import để kiểm tra.
if (/seed-posts\.ts$/.test(process.argv[1] ?? "")) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
