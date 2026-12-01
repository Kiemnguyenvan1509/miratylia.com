/**
 * Cấu trúc nội dung website mà admin sửa được (trang chủ, về chúng tôi, danh mục, liên hệ, chính sách...).
 * Dùng chung cho: kiểu TypeScript, kiểm tra dữ liệu khi admin lưu (server) và form admin (client).
 * Lưu trong bảng `settings`: mỗi key một JSON (xem SETTINGS_KEYS).
 */
import { z } from "zod";

const text = (max = 500) => z.string().trim().max(max, `Tối đa ${max} ký tự`);
const required = (max = 500) => text(max).min(1, "Không được để trống");
/** Đường dẫn ảnh: /uploads/..., /mock/... hoặc https://... */
const imageUrl = z
  .string()
  .trim()
  .regex(/^(\/(uploads|mock)\/[\w./-]+|https:\/\/\S+)$/, "Ảnh không hợp lệ");
const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Link phải bắt đầu bằng http:// hoặc https://");
const productIds = z.array(z.string().min(1)).max(40);

export const CATEGORY_SLUGS = ["nuoc-hoa", "hoa-tuoi", "hoa-sap"] as const;
export const categorySlugSchema = z.enum(CATEGORY_SLUGS);

// ---------------------------------------------------------------------------
// Liên hệ, giá, chính sách (dùng toàn website)
// ---------------------------------------------------------------------------
export const SOCIAL_NAMES = ["Facebook", "Instagram", "TikTok"] as const;

export const contactSchema = z.object({
  zaloOaUrl: z
    .string()
    .trim()
    .regex(/^https:\/\/(zalo\.me|oa\.zalo\.me)\/\S*$/, "Link Zalo phải có dạng https://zalo.me/..."),
  hotline: required(30),
  address: required(300),
  openingHours: required(120),
  mapUrl: optionalUrl,
  mapEmbedUrl: optionalUrl.refine(
    (v) => v === "" || v.startsWith("https://www.google.com/maps/embed"),
    "Link nhúng phải lấy từ Google Maps → Chia sẻ → Nhúng bản đồ (bắt đầu bằng https://www.google.com/maps/embed)",
  ),
  zaloMessageTemplate: required(300).refine((v) => v.includes("{product}"), "Phải có {product} để chèn tên sản phẩm"),
  socials: z.array(z.object({ name: z.enum(SOCIAL_NAMES), url: optionalUrl })).max(3),
});

export const policySchema = z.object({ title: required(120), content: required(2000) });
export const policiesSchema = z.array(policySchema).max(6);
export const showPricesSchema = z.boolean();

export const orderStepsSchema = z.array(z.object({ title: required(80), text: required(300) })).min(1).max(6);

export const ASSURANCE_ICONS = ["message", "store", "camera", "gift"] as const;
export const assurancesSchema = z
  .array(z.object({ icon: z.enum(ASSURANCE_ICONS), title: required(40), text: required(60) }))
  .max(4);

// ---------------------------------------------------------------------------
// Trang chủ
// ---------------------------------------------------------------------------
export const categoryHomeSchema = z.object({
  eyebrow: text(80),
  title: required(120),
  intro: text(600),
  theme: z.object({
    image: imageUrl,
    alt: text(200),
    eyebrow: text(80),
    title: required(120),
    description: text(400),
    zaloLabel: required(60),
  }),
  carouselTitle: required(80),
  featuredIds: productIds.max(2, "Chọn tối đa 2 sản phẩm nổi bật"),
  carouselIds: productIds,
});

export const ABOUT_TEASER_ICONS = ["leaf", "sparkles", "heart"] as const;

export const homeSchema = z.object({
  hero: z.object({
    image: imageUrl,
    imageAlt: text(200),
    badge: text(80),
    titleLine1: required(80),
    titleLine2: text(80),
    description: text(400),
    primaryCta: z.object({ label: required(40), href: required(200) }),
    highlights: z.array(z.object({ title: required(40), text: text(60) })).max(3),
  }),
  categories: z.object({
    "nuoc-hoa": categoryHomeSchema,
    "hoa-tuoi": categoryHomeSchema,
    "hoa-sap": categoryHomeSchema,
  }),
  collectionTeaser: z.object({ eyebrow: text(80), title: required(120), intro: text(400), productIds }),
  aboutTeaser: z.object({
    image: imageUrl,
    imageAlt: text(200),
    quote: text(200),
    eyebrow: text(80),
    title: required(160),
    description: text(600),
    values: z.array(z.object({ icon: z.enum(ABOUT_TEASER_ICONS), title: required(40), text: text(160) })).max(3),
  }),
  zaloCta: z.object({
    badge: text(80),
    titleLine1: required(120),
    titleLine2: text(120),
    description: text(400),
    trust: z.array(required(60)).max(4),
  }),
});

// ---------------------------------------------------------------------------
// Trang Về chúng tôi
// ---------------------------------------------------------------------------
export const ABOUT_VALUE_ICONS = ["leaf", "hand", "waves", "message"] as const;
const labeledImage = z.object({ src: imageUrl, alt: text(200), label: text(80) });

export const aboutSchema = z.object({
  hero: z.object({ image: imageUrl, imageAlt: text(200), eyebrow: text(80), title: required(160), text: text(600) }),
  story: z.object({
    eyebrow: text(80),
    title: required(120),
    paragraphs: z.array(required(1500)).min(1).max(6),
    quote: text(300),
    images: z.array(labeledImage).length(2, "Cần đúng 2 ảnh"),
  }),
  values: z.array(z.object({ icon: z.enum(ABOUT_VALUE_ICONS), title: required(60), text: text(300) })).max(4),
  gallery: z.array(labeledImage).max(3),
});

// ---------------------------------------------------------------------------
// Trang danh mục (3 nhóm cố định)
// ---------------------------------------------------------------------------
export const priceRangeSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9.-]+$/),
    label: required(40),
    min: z.number().int().min(0).optional(),
    max: z.number().int().min(0).optional(),
  })
  .refine((r) => r.min !== undefined || r.max !== undefined, "Cần giá từ hoặc giá đến")
  .refine((r) => r.min === undefined || r.max === undefined || r.min < r.max, "Giá từ phải nhỏ hơn giá đến");

export const categoryPageSchema = z.object({
  eyebrow: text(80),
  title: required(120),
  intro: text(600),
  image: imageUrl,
  imageAlt: text(200),
  priceRanges: z.array(priceRangeSchema).max(5),
  consult: z.object({ title: required(120), text: text(400), zaloLabel: required(60) }),
});

export const categoryPagesSchema = z.object({
  "nuoc-hoa": categoryPageSchema,
  "hoa-tuoi": categoryPageSchema,
  "hoa-sap": categoryPageSchema,
});

// ---------------------------------------------------------------------------
export type ContactSettings = z.infer<typeof contactSchema>;
export type Policy = z.infer<typeof policySchema>;
export type OrderStep = z.infer<typeof orderStepsSchema>[number];
export type Assurance = z.infer<typeof assurancesSchema>[number];
export type HomeContent = z.infer<typeof homeSchema>;
export type CategoryHomeContent = z.infer<typeof categoryHomeSchema>;
export type AboutContent = z.infer<typeof aboutSchema>;
export type CategoryPageContent = z.infer<typeof categoryPageSchema>;
export type PriceRange = z.infer<typeof priceRangeSchema>;

/** Cài đặt mà mọi trang khách (kể cả client component) cần biết. */
export type PublicSettings = ContactSettings & { showPrices: boolean; policies: Policy[] };

export type SiteContent = {
  settings: PublicSettings;
  orderSteps: OrderStep[];
  assurances: Assurance[];
  home: HomeContent;
  about: AboutContent;
  categoryPages: Record<(typeof CATEGORY_SLUGS)[number], CategoryPageContent>;
};

/** Key trong bảng `settings` → schema kiểm tra. Mỗi key admin lưu riêng. */
export const SETTINGS_SCHEMAS = {
  contact: contactSchema,
  show_prices: showPricesSchema,
  policies: policiesSchema,
  order_steps: orderStepsSchema,
  product_assurances: assurancesSchema,
  home: homeSchema,
  about: aboutSchema,
  category_pages: categoryPagesSchema,
} as const;
export type SettingsKey = keyof typeof SETTINGS_SCHEMAS;
