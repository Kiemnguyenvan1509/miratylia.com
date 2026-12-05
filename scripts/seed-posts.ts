/**
 * Nạp 3 bài Cẩm nang mẫu để xem giao diện — CHỈ chạy khi bảng posts đang trống.
 *
 *   npm run db:seed-posts
 *
 * Bài mẫu dùng ảnh có sẵn trong /public/mock. Admin sửa hoặc xóa trong Admin → Cẩm nang.
 */
import pg from "pg";
import type { RichNode } from "@/lib/blog/render";
import { loadEnv } from "./env.mjs";

loadEnv();

const p = (...parts: (string | RichNode)[]): RichNode => ({
  type: "paragraph",
  content: parts.map((x) => (typeof x === "string" ? { type: "text", text: x } : x)),
});
const b = (text: string): RichNode => ({ type: "text", text, marks: [{ type: "bold" }] });
const h = (level: 2 | 3, text: string): RichNode => ({ type: "heading", attrs: { level }, content: [{ type: "text", text }] });
const ul = (...items: (string | (string | RichNode)[])[]): RichNode => ({
  type: "bulletList",
  content: items.map((it) => ({ type: "listItem", content: [typeof it === "string" ? p(it) : p(...it)] })),
});
const quote = (text: string): RichNode => ({ type: "blockquote", content: [p(text)] });
const img = (src: string, caption: string): RichNode => ({ type: "image", attrs: { src, alt: caption, title: caption } });
const doc = (...content: RichNode[]): RichNode => ({ type: "doc", content });

const samples = [
  {
    title: "Cách xịt nước hoa thơm lâu cả ngày: 7 bí quyết ít người biết",
    slug: "cach-xit-nuoc-hoa-thom-lau",
    category: "nuoc-hoa",
    excerpt: "Xịt đúng điểm, đúng lượng và bảo quản đúng cách giúp mùi hương bám lâu hơn mà không bị gắt.",
    cover: "/mock/chu-de-nuoc-hoa.jpg",
    daysAgo: 2,
    content: doc(
      p("Bạn vừa sở hữu một chai nước hoa yêu thích nhưng mùi hương chỉ thoảng qua vài tiếng? Chỉ cần thay đổi vài thói quen nhỏ, hương thơm sẽ ở bên bạn lâu hơn rất nhiều."),
      h(2, "1. Xịt lên da vừa được dưỡng ẩm"),
      p("Da khô giữ mùi kém. Thoa một lớp kem dưỡng không mùi trước khi xịt sẽ giúp tinh dầu bám chắc hơn và tỏa hương đều hơn."),
      h(2, "2. Chọn đúng điểm mạch đập"),
      p("Những vùng ấm trên cơ thể giúp mùi hương lan tỏa tự nhiên:"),
      ul("Cổ tay và cổ", "Phía sau tai", "Khuỷu tay trong", "Sau đầu gối (khi mặc váy)"),
      quote("Đừng chà hai cổ tay vào nhau sau khi xịt — ma sát làm vỡ các phân tử hương đầu và khiến mùi nhanh bay hơn."),
      h(2, "3. Xịt nhẹ lên tóc và quần áo"),
      p("Tóc và vải giữ mùi rất tốt. Xịt từ khoảng cách 20–30 cm để hương phủ đều, tránh để lại vết trên vải lụa sáng màu."),
      img("/mock/aqua-celestia-forte.jpg", "Mùi hương tươi mát cho ngày hè"),
      h(2, "4. Bảo quản nơi khô, tối và mát"),
      p("Ánh nắng và nhiệt độ cao làm nước hoa nhanh biến mùi. Hãy cất chai trong hộp, tránh để trong nhà tắm hay trên xe ô tô."),
      p("Cần gợi ý mùi hương hợp cá tính? ", b("Nhắn Mira Tylia qua Zalo"), " để được tư vấn miễn phí."),
    ),
  },
  {
    title: "5 cách giữ hoa tươi lâu trong mùa nóng",
    slug: "cach-giu-hoa-tuoi-lau",
    category: "hoa-tuoi",
    excerpt: "Cắt cành đúng cách, thay nước thường xuyên và đặt bình hoa đúng chỗ giúp hoa tươi thêm vài ngày.",
    cover: "/mock/chu-de-hoa-tuoi.jpg",
    daysAgo: 5,
    content: doc(
      p("Một bó hoa đẹp xứng đáng được tươi lâu nhất có thể. Dưới đây là những bước đơn giản Mira Tylia vẫn áp dụng mỗi ngày tại cửa hàng."),
      h(2, "Cắt vát gốc dưới vòi nước"),
      p("Dùng kéo sắc cắt chéo 45° khoảng 2–3 cm ở gốc, tốt nhất là cắt ngay dưới vòi nước chảy để bọt khí không chặn mạch dẫn nước."),
      h(2, "Thay nước mỗi ngày"),
      p("Nước sạch, mát giúp hạn chế vi khuẩn. Mỗi lần thay nước, rửa sạch bình và cắt lại gốc một chút."),
      h(2, "Bỏ lá ngập nước"),
      p("Lá nằm dưới mặt nước sẽ nhanh thối và làm nước đục. Hãy tỉa sạch phần lá này."),
      h(2, "Tránh nắng và trái cây chín"),
      p("Đặt bình hoa nơi thoáng mát, tránh ánh nắng trực tiếp và xa đĩa trái cây — khí ethylene từ trái cây chín khiến hoa mau tàn."),
      ul([b("Hoa hồng: "), "thêm một chút đường vào nước"], [b("Tulip: "), "dùng nước lạnh, cắm thấp"], [b("Cẩm tú cầu: "), "phun sương lên cánh hoa"]),
    ),
  },
  {
    title: "Gợi ý quà tặng 20/10 tinh tế cho mẹ, vợ và người thương",
    slug: "goi-y-qua-tang-20-10",
    category: "qua-tang",
    excerpt: "Nước hoa, hoa tươi hay hoa sáp — chọn món quà nào để ngày 20/10 thật trọn vẹn?",
    cover: "/mock/bo-qua-tang-mira-tylia.jpg",
    daysAgo: 9,
    content: doc(
      p("Mỗi người phụ nữ có một gu riêng. Một món quà tinh tế không cần đắt tiền, chỉ cần đúng với người nhận."),
      h(2, "Tặng mẹ: hoa sáp bền đẹp"),
      p("Hoa sáp giữ màu nhiều năm, không cần chăm sóc — món quà ý nghĩa để mẹ ngắm mỗi ngày."),
      h(2, "Tặng vợ: nước hoa kèm bó hoa nhỏ"),
      p("Một chai nước hoa hợp phong cách đi cùng bó hoa nhỏ là set quà không bao giờ lỗi mốt."),
      h(2, "Tặng người thương: hộp quà phối sẵn"),
      p("Hộp quà phối hoa, nến thơm và thiệp viết tay giúp bạn trao gửi trọn vẹn cảm xúc."),
      p("Mira Tylia nhận phối quà theo yêu cầu và ", b("gửi ảnh thực tế trước khi giao"), "."),
    ),
  },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL (xem .env.example).");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ n: number }>("select count(*)::int as n from posts");
    if (rows[0].n > 0) {
      console.log(`Đã có ${rows[0].n} bài viết → bỏ qua (không ghi đè bài thật).`);
      return;
    }
    for (const s of samples) {
      await client.query(
        `insert into posts (title, slug, category, excerpt, cover_url, cover_alt, content, status, published_at)
         values ($1, $2, $3, $4, $5, $1, $6, 'published', now() - make_interval(days => $7))`,
        [s.title, s.slug, s.category, s.excerpt, s.cover, JSON.stringify(s.content), s.daysAgo],
      );
    }
    console.log(`Đã thêm ${samples.length} bài viết mẫu.`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
