/**
 * Dữ liệu form Thêm/Sửa sản phẩm — dùng chung cho form (client) và Server Action (kiểm tra lại phía server).
 */
import { z } from "zod";
import { CATEGORY_SLUGS } from "@/lib/content/schema";
import { normalize } from "@/lib/search";

/** Thuộc tính riêng theo nhóm (giai đoạn 6). `options`: chọn từ danh sách; không có → ô nhập tự do kèm gợi ý. */
export type AttributeField = { key: string; label: string; options?: string[]; suggestions?: string[] };

export const ATTRIBUTE_FIELDS: Record<(typeof CATEGORY_SLUGS)[number], AttributeField[]> = {
  "nuoc-hoa": [
    { key: "scentFamily", label: "Nhóm hương", suggestions: ["Hoa cỏ", "Gỗ", "Cam chanh", "Phương Đông", "Biển", "Xạ hương"] },
    { key: "concentration", label: "Nồng độ", options: ["EDP", "EDT", "Parfum", "EDC"] },
    { key: "gender", label: "Giới tính", options: ["Nam", "Nữ", "Unisex"] },
  ],
  "hoa-tuoi": [
    { key: "flowerType", label: "Loại hoa", suggestions: ["Hồng", "Tulip", "Lan", "Mẫu đơn", "Cẩm tú cầu", "Hướng dương"] },
    { key: "color", label: "Màu", suggestions: ["Đỏ", "Hồng", "Trắng", "Vàng", "Mix"] },
  ],
  "hoa-sap": [{ key: "style", label: "Kiểu", options: ["Hộp", "Bó", "Giỏ"] }],
};

/** Nhãn nhóm phiên bản theo danh mục (hiện trên form). */
export const VARIANT_HINT: Record<(typeof CATEGORY_SLUGS)[number], string> = {
  "nuoc-hoa": "Ví dụ: 30ml, 50ml, 100ml",
  "hoa-tuoi": "Ví dụ: Size M, Size L, Lẵng lớn",
  "hoa-sap": "Ví dụ: Hộp nhỏ, Hộp lớn",
};

export const MAX_PRODUCT_IMAGES = 6;
export const STOCK_STATUSES = ["in_stock", "preorder", "out_of_stock"] as const;

/** "Bó Hoa \"Morning Dew\"" → "bo-hoa-morning-dew" */
export function slugify(text: string) {
  return normalize(text).replace(/\s+/g, "-").slice(0, 80).replace(/-+$/g, "");
}

const trimmed = (max: number) => z.string().trim().max(max, `Tối đa ${max} ký tự`);

export const productInputSchema = z
  .object({
    id: z.string().optional(),
    category: z.enum(CATEGORY_SLUGS, { message: "Chọn danh mục" }),
    name: trimmed(160).min(2, "Nhập tên sản phẩm"),
    slug: z
      .string()
      .trim()
      .max(80)
      .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang"),
    brand: trimmed(120),
    shortDescription: trimmed(300),
    description: trimmed(5000),
    attributes: z.record(z.string(), trimmed(80)),
    variants: z
      .array(
        z.object({
          name: trimmed(60).min(1, "Nhập tên phiên bản"),
          price: z.number({ message: "Nhập giá" }).int("Giá phải là số nguyên").min(0, "Giá không âm").max(2_000_000_000),
          isDefault: z.boolean(),
        }),
      )
      .min(1, "Cần ít nhất 1 phiên bản giá")
      .max(10, "Tối đa 10 phiên bản"),
    images: z
      .array(
        z.object({
          url: z.string().regex(/^\/(uploads|mock)\/[\w./-]+$/, "Ảnh không hợp lệ"),
          alt: trimmed(200),
        }),
      )
      .max(MAX_PRODUCT_IMAGES, `Tối đa ${MAX_PRODUCT_IMAGES} ảnh`),
    isFeatured: z.boolean(),
    isVisible: z.boolean(),
    hidePrice: z.boolean(),
    stockStatus: z.enum(STOCK_STATUSES),
  })
  .superRefine((p, ctx) => {
    const allowed = new Set(ATTRIBUTE_FIELDS[p.category].map((f) => f.key));
    for (const key of Object.keys(p.attributes)) {
      if (!allowed.has(key)) ctx.addIssue({ code: "custom", path: ["attributes", key], message: "Thuộc tính không thuộc danh mục này" });
    }
    for (const f of ATTRIBUTE_FIELDS[p.category]) {
      const v = p.attributes[f.key];
      if (f.options && v && !f.options.includes(v)) {
        ctx.addIssue({ code: "custom", path: ["attributes", f.key], message: `Chọn một trong: ${f.options.join(", ")}` });
      }
    }
    const names = p.variants.map((v) => v.name.toLowerCase());
    if (new Set(names).size !== names.length) ctx.addIssue({ code: "custom", path: ["variants"], message: "Tên phiên bản bị trùng" });
  });

export type ProductInput = z.infer<typeof productInputSchema>;

/** Giá trong form có thể đang trống (null) khi chủ shop đang gõ. */
export type ProductFormVariant = { name: string; price: number | null; isDefault: boolean };
export type ProductFormValue = Omit<ProductInput, "variants"> & { variants: ProductFormVariant[] };

/** Form trống cho sản phẩm mới (dùng được cả ở server page lẫn client form). */
export function emptyProduct(category: (typeof CATEGORY_SLUGS)[number] = "nuoc-hoa"): ProductFormValue {
  return {
    category, name: "", slug: "", brand: "", shortDescription: "", description: "", attributes: {},
    variants: [{ name: "", price: null, isDefault: true }], images: [],
    isFeatured: false, isVisible: true, hidePrice: false, stockStatus: "in_stock",
  };
}

/** Kết quả trả về từ Server Action của admin. */
export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Lỗi zod → { "variants.0.price": "Nhập giá", ... } để form hiện ngay dưới ô nhập. */
export function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = i.path.map(String).join(".");
    out[key] ??= i.message;
  }
  return out;
}
