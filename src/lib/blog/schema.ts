import { z } from "zod";
import { POST_CATEGORY_SLUGS, type PostCategory } from "@/config/blog";
import { EMPTY_DOC, LOCAL_IMAGE_RE, imageSources, plainText, type RichNode } from "./render";

const MAX_CONTENT_BYTES = 400_000;
const imageUrl = z.string().regex(/^\/(uploads|mock)\/[\w./-]+$/, "Ảnh không hợp lệ");

const contentSchema = z
  .custom<RichNode>((v) => typeof v === "object" && v !== null && (v as RichNode).type === "doc", "Nội dung không hợp lệ")
  .refine((v) => JSON.stringify(v).length <= MAX_CONTENT_BYTES, "Bài viết quá dài — hãy chia thành nhiều bài")
  .refine(
    (v) => imageSources(v).every((src) => LOCAL_IMAGE_RE.test(src)),
    "Có ảnh dán từ nơi khác chưa được tải lên website — xóa ảnh đó rồi dùng nút “Chèn ảnh”",
  );

export const postInputSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().trim().min(5, "Nhập tiêu đề (ít nhất 5 ký tự)").max(160, "Tối đa 160 ký tự"),
    slug: z
      .string()
      .trim()
      .max(100)
      .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang"),
    category: z.enum(POST_CATEGORY_SLUGS as [PostCategory, ...PostCategory[]], "Chọn chuyên mục"),
    excerpt: z.string().trim().max(300, "Tối đa 300 ký tự"),
    coverUrl: z.union([z.literal(""), imageUrl]),
    coverAlt: z.string().trim().max(200),
    content: contentSchema,
    status: z.enum(["draft", "published"]),
    /** ISO; để trống khi đăng → lấy thời điểm đăng. */
    publishedAt: z.string().nullable(),
    seoTitle: z.string().trim().max(70, "Tối đa 70 ký tự"),
    seoDescription: z.string().trim().max(170, "Tối đa 170 ký tự"),
    ogImageUrl: z.union([z.literal(""), imageUrl]),
  })
  .superRefine((v, ctx) => {
    if (v.status !== "published") return;
    // Bài đăng lên website phải đủ nội dung tối thiểu (nháp thì lưu thoải mái).
    if (!v.coverUrl) ctx.addIssue({ code: "custom", path: ["coverUrl"], message: "Chọn ảnh bìa trước khi đăng" });
    if (plainText(v.content).trim().length < 50) {
      ctx.addIssue({ code: "custom", path: ["content"], message: "Nội dung quá ngắn để đăng (ít nhất vài câu)" });
    }
  });

export type PostInput = z.infer<typeof postInputSchema>;

export const emptyPost = (): PostInput => ({
  title: "",
  slug: "",
  category: "nuoc-hoa",
  excerpt: "",
  coverUrl: "",
  coverAlt: "",
  content: EMPTY_DOC,
  status: "draft",
  publishedAt: null,
  seoTitle: "",
  seoDescription: "",
  ogImageUrl: "",
});
