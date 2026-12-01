import { z } from "zod";

export const collectionInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nhập tên bộ sưu tập").max(120),
  slug: z
    .string()
    .trim()
    .max(80)
    .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang"),
  eyebrow: z.string().trim().max(80),
  description: z.string().trim().max(1000),
  imageUrl: z.string().regex(/^\/(uploads|mock)\/[\w./-]+$/, "Chọn ảnh bìa"),
  highlights: z.array(z.string().trim().min(1, "Không để trống").max(60)).max(4),
  isVisible: z.boolean(),
  productIds: z.array(z.string().min(1)).max(40),
});

export type CollectionInput = z.infer<typeof collectionInputSchema>;

export const emptyCollection = (): CollectionInput => ({
  name: "", slug: "", eyebrow: "", description: "", imageUrl: "", highlights: [], isVisible: true, productIds: [],
});
