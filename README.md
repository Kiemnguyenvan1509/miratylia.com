# Mira Tylia — miritalya.com

Website giới thiệu và tư vấn bán **nước hoa, hoa tươi, hoa sáp**. Khách đặt hàng qua **Zalo OA**, website không có giỏ hàng.

Kế hoạch tổng thể: [`../QUY_TRINH_DU_AN.md`](../QUY_TRINH_DU_AN.md) · Thiết kế đã duyệt: [`../stitch_day_five_luxury/`](../stitch_day_five_luxury/)

## Công nghệ

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- Tailwind CSS v4 (token khai báo bằng `@theme` trong `src/app/globals.css`)
- Font: Playfair Display (tiêu đề) + Montserrat (nội dung), tự host qua `next/font`, có subset tiếng Việt
- Icon: `lucide-react`
- **PostgreSQL** tự cài trên VPS (driver `pg`, SQL thuần, không ORM). Ảnh upload lưu trên ổ đĩa VPS. Đăng nhập admin tự làm (mốc C1)

## Chạy ở máy local

Cần PostgreSQL 14+ (dùng Docker hoặc Postgres cài sẵn trên máy):

```bash
npm install
cp .env.example .env.local     # sửa DATABASE_URL nếu cần
docker compose up -d           # (tùy chọn) chạy Postgres cho dev
npm run db:setup               # = db:migrate (tạo bảng) + db:seed (nạp 43 sản phẩm mẫu)
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start   # build cần kết nối được database
```

Triển khai lên VPS: xem [`deploy/README.md`](deploy/README.md).

## SEO & link preview (Zalo, Facebook)

- Website render phía server → HTML trả về đã có đủ thẻ Open Graph / Twitter / canonical (bot không cần chạy JavaScript).
- Metadata mọi trang tạo bằng `pageMetadata()` trong `src/lib/seo.ts` (luôn đủ og:type, og:url, og:site_name, og:locale, og:image…).
- Ảnh chia sẻ sản phẩm: `/og/san-pham/<slug>.jpg?v=<mã>` — JPEG 1200×630 tạo từ ảnh đại diện thật (không cắt, nền kem). Không có ảnh → ảnh thương hiệu `src/app/opengraph-image.png`.
- **`SITE_URL` trong `.env`** là gốc của mọi URL tuyệt đối. Địa chỉ IP/localhost → tự gắn `noindex` toàn site. Có tên miền: đổi thành `https://miritalya.com` rồi build lại.

## Trang quản trị (CMS)

- Địa chỉ: `/admin` (đăng nhập bằng email + mật khẩu). Tạo tài khoản / đặt lại mật khẩu trên VPS:
  `npm run admin:create -- <email>` (tự sinh mật khẩu, in ra một lần) hoặc `npm run admin:create -- <email> '<mật khẩu>'`.
- Quản lý: sản phẩm (ảnh, phiên bản giá, thuộc tính, ẩn/hiện, nổi bật, ẩn giá riêng, trạng thái bán hàng, thùng rác 30 ngày),
  bộ sưu tập, nội dung trang chủ / trang danh mục / về chúng tôi, liên hệ – Zalo – hotline – chính sách, công tắc giá toàn web.
- Lưu là website đổi ngay (`updateTag`). Sai mật khẩu 5 lần → khóa 15 phút. Phiên đăng nhập 7 ngày.
- Ảnh upload: trình duyệt thu nhỏ trước khi gửi → server nén WebP 1600px → lưu `UPLOAD_DIR` (mặc định `../uploads`), phục vụ tại `/uploads/...`.
- Nội dung trang lưu trong bảng `settings` (key → JSON, kiểm tra bằng `src/lib/content/schema.ts`); thiếu key thì dùng nội dung mẫu (`src/lib/content/defaults.ts`).

Yêu cầu Node.js 20 trở lên (đang dùng 22).

## Cấu trúc thư mục

```
src/
├── app/                 # Các trang (App Router)
│   ├── layout.tsx       # Layout gốc: font, metadata, lang="vi"
│   ├── globals.css      # Design token (màu, cỡ chữ, khoảng cách, bóng...)
│   ├── icon.png         # Favicon (biểu tượng M)
│   ├── opengraph-image.png  # Ảnh khi chia sẻ link lên Facebook/Zalo
│   └── apple-icon.png
├── assets/brand/        # logo.png (xếp dọc), logo-mark.png (biểu tượng M), logo-wordmark.png (chữ), nền trong suốt. File gốc: ../brand/
│   ├── (site)/          # Nhóm trang khách hàng — layout có header, footer, nút Zalo nổi
│   └── not-found.tsx    # Trang 404
├── components/
│   ├── home/            # Hero, CategorySection, CollectionTeaser, AboutTeaser, ZaloCtaBand
│   ├── catalog/         # CategoryPage, CategoryBrowser (lọc giá + sắp xếp), ConsultBanner
│   ├── search/          # SearchView (tìm kiếm phía trình duyệt, lib/search.ts chuẩn hóa không dấu)
│   ├── product/         # ProductCard, FeatureCard, ProductCarousel, PriceTag, ProductGallery, ProductPurchase
│   ├── motion/          # Reveal (fade-in khi cuộn, CSS scroll-driven)
│   ├── layout/          # SiteHeader, MobileMenu, SiteFooter, useNavState (menu + scroll-spy)
│   ├── zalo/            # ZaloButton (link + data-zalo-message), ZaloCopyListener (sao chép lời nhắn), FloatingZalo
│   ├── icons/           # Icon mạng xã hội
│   └── ui/              # Thành phần dùng chung: Container, Logo...
├── config/site.ts       # Tên thương hiệu, menu, 3 danh mục + màu, liên hệ tạm
├── data/mock/           # DỮ LIỆU MẪU mốc A: products.ts (43 sản phẩm), home.ts (trang chủ), categories.ts (trang danh mục, mốc lọc giá, cam kết),
│                        #   collections.ts (4 bộ sưu tập), about.ts (Về chúng tôi, các bước đặt hàng)
├── lib/db.ts            # Pool kết nối PostgreSQL (chỉ server)
├── lib/catalog.ts       # Hàm lấy dữ liệu từ PostgreSQL, có cache ("use cache" + tag "catalog"). Chỉ server
├── lib/product.ts       # defaultVariant, productHref — dùng được cả trong Client Component
├── lib/format.ts        # Định dạng giá VND, giá thấp nhất, "Từ ..."
└── types/catalog.ts     # Kiểu Product / Variant / Collection / Banner (khớp database)

db/migrations/           # File SQL tạo/sửa bảng, chạy theo thứ tự bằng npm run db:migrate
scripts/                 # migrate.mjs, seed.ts (nạp dữ liệu mẫu từ src/data/mock vào database)
deploy/                  # Hướng dẫn VPS, cấu hình Nginx, PM2, script backup
```

## Design token (dùng trực tiếp như class Tailwind)

| Nhóm | Ví dụ class |
|---|---|
| Màu thương hiệu (đồng, theo logo) | `text-bronze` (nhấn chính), `bg-bronze-deep`, `border-bronze-light` (chỉ trang trí), `bg-blush` |
| Màu nền tảng | `bg-canvas`, `bg-sand`, `text-sea`, `text-charcoal`, `bg-zalo` |
| Màu danh mục | `bg-perfume-navy`, `bg-perfume-mist`, `bg-fresh-sage`, `bg-soap-nude`, `bg-soap-lavender`... |
| Màu Material (khớp bản Stitch) | `bg-surface`, `text-on-surface`, `text-on-surface-variant`, `text-primary` (= đồng), `text-secondary`... |
| Cỡ chữ | `text-display-hero`, `text-headline-lg`, `text-headline-sm`, `text-body-md`, `text-label-uppercase`... |
| Font | `font-serif` (Playfair), `font-sans` (Montserrat, mặc định) |
| Khoảng cách | `px-margin-mobile`, `py-space-xl`, `gap-gutter`, `h-header` |
| Khung | `max-w-site` (1360px) |
| Bo góc | `rounded-media` (14px), `rounded-zalo` (10px) |
| Bóng | `shadow-soft`, `shadow-lift`, `shadow-zalo`, `shadow-header` |

## Nút Zalo

Dùng `<ZaloButton context={...}>` cho mọi nút Zalo. Context gồm `general`, `category`, `product` (kèm `variantName`) và `search`.

Link `zalo.me` **không hỗ trợ điền sẵn tin nhắn**. Vì vậy với các context có lời nhắn, khi bấm nút, lời nhắn được sao chép vào clipboard và hiện thông báo "dán vào ô chat Zalo". Mẫu lời nhắn nằm trong `src/lib/zalo.ts` và `contact.zaloMessageTemplate`.

## Quy ước

- Mỗi module (A1, A2...) tham chiếu đúng bản Stitch tương ứng.
- Ảnh mẫu trong `public/mock/` được tải từ bản Stitch rồi cắt bỏ phần giao diện web và làm mờ chữ "ÉLIXIR & FLEUR" mà AI tạo ra. Khi có ảnh sản phẩm thật thì thay toàn bộ.
- Trên mobile, kiểm tra tràn ngang bằng cách so `window.innerWidth` với độ rộng thiết bị. Một phần tử tràn sẽ làm trình duyệt mobile nới rộng cả khung trang. Các khối flex có chữ `truncate` cần thêm `min-w-0`.
- Khi bật Cache Components thì không dùng được `dynamicParams`. Slug sản phẩm không tồn tại vẫn hiện trang 404 và có thẻ `noindex`, nhưng mã HTTP là 200 (đây là hành vi được ghi trong tài liệu Next 16).
- Bộ lọc giá của trang danh mục chạy phía trình duyệt và ghi trạng thái lên URL bằng `history.replaceState`. Không dùng `searchParams` để trang vẫn được dựng sẵn hoàn toàn.
- Header dùng `position: fixed`, nên trang mới thêm `pt-header` ở phần đầu. Riêng trang chủ để hero tràn lên dưới header.
- Cache Components đang bật: không gọi `new Date()`, `Math.random()`... trực tiếp trong Server Component. Cần bọc bằng `"use cache"` (xem `CopyrightYear` trong footer).
- Dữ liệu mẫu ở mốc A phải theo kiểu trong `src/types/catalog.ts`, để mốc B chỉ cần đổi nguồn dữ liệu.
- Thông tin liên hệ trong `src/config/site.ts` là tạm thời. Bảng `settings` đã có dữ liệu (seed), mốc C4 sẽ đổi giao diện sang đọc từ bảng này.
- **Database:** chỉ import `@/lib/catalog` / `@/lib/db` trong Server Component (có `server-only` chặn). Client Component dùng `@/lib/product`.
- Mọi câu SQL dùng tham số `$1, $2...`, không nối chuỗi. Đổi cấu trúc bảng bằng file migration mới (`db/migrations/002_...sql`), không sửa file đã chạy.
- Sau khi admin ghi dữ liệu (mốc C), gọi `updateTag(CATALOG_TAG)` trong Server Action để website cập nhật ngay.
- Nội dung trang chủ (`data/mock/home.ts`), trang danh mục (`categories.ts`) và Về chúng tôi (`about.ts`) vẫn nằm trong code; sẽ chuyển vào database ở mốc C3. ID sản phẩm mẫu (`p01`...) được giữ nguyên trong database nên các danh sách chọn tay ở `home.ts` vẫn đúng.
- Ảnh admin upload (mốc C2) lưu ở `/www/wwwroot/miratylia/uploads`, Nginx phục vụ tại `/uploads/`. Lưu ý: `next/image` không tự tối ưu được ảnh do Nginx phục vụ (nó tự gọi lại chính Next.js) → khi làm C2 cần chọn: phục vụ `/uploads` qua Route Handler của Next, hoặc dùng `unoptimized` và tự nén WebP lúc upload (ví dụ bằng `sharp`).

## Tiến độ

- [x] **A1:** Khởi tạo dự án, design token, font, logo, favicon
- [x] **A2:** Layout chung: header cố định thu gọn khi cuộn, menu (trang chủ thì cuộn + scroll-spy, trang khác thì mở trang), menu mobile, footer có chính sách, nút Zalo nổi, trang 404
- [x] **A3:** Trang chủ: hero có parallax, 3 section danh mục (1 ảnh lớn + 2 sản phẩm nổi bật + carousel kéo/vuốt), bộ sưu tập nổi bật, giới thiệu, dải tư vấn Zalo, hiệu ứng fade-in
- [x] **A4:** Trang danh mục `/nuoc-hoa`, `/hoa-tuoi`, `/hoa-sap` (lọc theo giá + sắp xếp, lưu trên URL) và trang chi tiết `/san-pham/[slug]` (ảnh phóng to, chọn phiên bản đổi giá, nút Zalo kèm phiên bản, sản phẩm liên quan, JSON-LD). Dữ liệu mẫu tăng lên 43 sản phẩm
- [x] **A5:** `/bo-suu-tap` (4 bộ sưu tập do admin chọn sản phẩm), `/ve-chung-toi`, `/lien-he` (Zalo, hotline, cửa hàng, khung bản đồ nhúng, hướng dẫn đặt hàng 4 bước), `/tim-kiem` (tìm không dấu, lọc theo danh mục, không có kết quả thì gợi ý Zalo kèm từ khóa), `sitemap.xml`, `robots.txt`
- [x] **C1–C4:** Trang quản trị `/admin`: đăng nhập, tổng quan, sản phẩm + thùng rác, bộ sưu tập, trang chủ, trang danh mục, về chúng tôi, liên hệ & cài đặt. Website khách đọc toàn bộ nội dung/cài đặt từ database
- [x] **A6:** Rà responsive (11 trang × 8 cỡ màn hình 320–1920px), sửa trợ năng theo axe, tối ưu hiệu năng (xem mục "Hiệu năng & trợ năng" bên dưới)
- [x] **B1–B2:** PostgreSQL tự cài trên VPS (thay Supabase Cloud): bảng ở `db/migrations/001_init.sql`, nạp 43 sản phẩm mẫu, `lib/catalog.ts` đọc từ database. Đã kiểm tra dữ liệu đọc ra khớp 100% dữ liệu mẫu, build 59 trang thành công

## Hiệu năng & trợ năng (đo ở A6, Lighthouse 13.6 chế độ mobile, chạy trên localhost)

| Trang | Hiệu năng (mô phỏng / giới hạn thật) | Trợ năng | Best practices | SEO |
|---|---|---|---|---|
| `/nuoc-hoa`, `/hoa-sap`, `/lien-he` | 100 / 84–93 | 100 | 100 | 100 |
| `/san-pham/...`, `/ve-chung-toi` | 83–84 / 88–89 | 96–100 | 100 | 100 |
| `/`, `/hoa-tuoi`, `/bo-suu-tap` | 80–84 / 56–79 | 100 | 100 | 100 |

- CLS = 0 trên mọi trang. LCP đo thực tế (không giới hạn tốc độ) dưới 0,5 giây.
- Ở chế độ mô phỏng, trang có LCP là ảnh bị Lighthouse cộng thời gian xử lý JavaScript vào LCP (khoảng 4,5–5 giây). Số đo thực tế thấp hơn nhiều.
- Trang nhiều thẻ sản phẩm (trang chủ, bộ sưu tập) tốn thời gian React kích hoạt (hydrate) → TBT cao trên máy yếu.
- Sau khi deploy cần đo lại bằng PageSpeed Insights với domain thật (giai đoạn 8).

**Đã tối ưu:**
- Nút Zalo là link HTML thuần. Chỉ có một `ZaloCopyListener` cho cả trang.
- Hiệu ứng hiện dần và parallax chạy bằng CSS scroll-driven animations (không cần JS).
- Playfair nghiêng tách riêng, không preload. Logo dùng `fetchPriority="low"` vì React 19 tự preload ảnh không lazy.
- Ảnh LCP dùng `preload` hoặc `fetchPriority="high"` (Next 16 bỏ `priority`).
- `content-visibility: auto` (`cv-auto`) cho section dưới màn hình đầu. **Không** dùng cho section là đích link neo.
- Carousel có `scroll-padding` bằng lề trong. Nếu thiếu, trình duyệt tự cuộn khi tải trang, làm Chrome ngừng đo LCP và thẻ đầu dính mép.

**Kiểm thử cục bộ:** thư mục `../.qa/` có `audit.js` (responsive, vùng bấm, axe), `zalo.js` (nút Zalo, hiệu ứng, cuộn neo), `lh.sh` (Lighthouse). Cần chạy server `npx next start -p 3123` trước.
