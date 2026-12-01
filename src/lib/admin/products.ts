/**
 * Đọc/ghi sản phẩm cho trang quản trị (chỉ server). Gọi requireAdmin() ở tầng Server Action/trang trước khi dùng.
 */
import "server-only";
import { query, withTransaction } from "@/lib/db";
import { deleteUploadedImage } from "@/lib/uploads";
import type { CategorySlug } from "@/config/site";
import type { StockStatus } from "@/types/catalog";
import { slugify, type ProductInput } from "./product-schema";

export const TRASH_DAYS = 30;

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  category: CategorySlug;
  image: string | null;
  minPrice: number | null;
  variantCount: number;
  isVisible: boolean;
  isFeatured: boolean;
  hidePrice: boolean;
  stockStatus: StockStatus;
  updatedAt: string;
  deletedAt: string | null;
};

const ROW_SQL = `
  select p.id, p.name, p.slug, p.brand, c.slug as category,
         (select url from product_images i where i.product_id = p.id order by sort_order, id limit 1) as image,
         (select min(price) from product_variants v where v.product_id = p.id)::int as "minPrice",
         (select count(*) from product_variants v where v.product_id = p.id)::int as "variantCount",
         p.is_visible as "isVisible", p.is_featured as "isFeatured", p.hide_price as "hidePrice",
         p.stock_status as "stockStatus",
         to_char(p.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "updatedAt",
         to_char(p.deleted_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "deletedAt"
  from products p join categories c on c.id = p.category_id`;

export async function listProducts(): Promise<AdminProductRow[]> {
  return query<AdminProductRow>(`${ROW_SQL} where p.deleted_at is null order by c.sort_order, p.sort_order, p.created_at desc`);
}

export async function listTrash(): Promise<AdminProductRow[]> {
  return query<AdminProductRow>(`${ROW_SQL} where p.deleted_at is not null order by p.deleted_at desc`);
}

/** Danh sách gọn để chọn sản phẩm (trang chủ, bộ sưu tập). */
export async function listProductOptions() {
  return query<{ id: string; name: string; category: CategorySlug; image: string | null; isVisible: boolean }>(
    `select p.id, p.name, c.slug as category, p.is_visible as "isVisible",
            (select url from product_images i where i.product_id = p.id order by sort_order, id limit 1) as image
     from products p join categories c on c.id = p.category_id
     where p.deleted_at is null order by c.sort_order, p.name`,
  );
}

export async function getProductForEdit(id: string): Promise<(ProductInput & { id: string; slug: string }) | null> {
  const [row] = await query<{ product: ProductInput & { id: string; slug: string } }>(
    `select jsonb_build_object(
       'id', p.id, 'category', c.slug, 'name', p.name, 'slug', p.slug, 'brand', coalesce(p.brand, ''),
       'shortDescription', p.short_description, 'description', p.description, 'attributes', p.attributes,
       'isFeatured', p.is_featured, 'isVisible', p.is_visible, 'hidePrice', p.hide_price, 'stockStatus', p.stock_status,
       'variants', coalesce((select jsonb_agg(jsonb_build_object('name', v.name, 'price', v.price, 'isDefault', v.is_default)
                             order by v.sort_order, v.id) from product_variants v where v.product_id = p.id), '[]'::jsonb),
       'images', coalesce((select jsonb_agg(jsonb_build_object('url', i.url, 'alt', i.alt) order by i.sort_order, i.id)
                           from product_images i where i.product_id = p.id), '[]'::jsonb)
     ) as product
     from products p join categories c on c.id = p.category_id
     where p.id = $1 and p.deleted_at is null`,
    [id],
  );
  return row?.product ?? null;
}

/** Slug chưa bị sản phẩm khác (chưa xóa) dùng: "ten-san-pham", "ten-san-pham-2"... */
async function uniqueSlug(base: string, excludeId?: string) {
  const root = base || "san-pham";
  const taken = new Set(
    (
      await query<{ slug: string }>(
        "select slug from products where deleted_at is null and (slug = $1 or slug like $1 || '-%') and id is distinct from $2",
        [root, excludeId ?? null],
      )
    ).map((r) => r.slug),
  );
  if (!taken.has(root)) return root;
  for (let i = 2; ; i++) if (!taken.has(`${root}-${i}`)) return `${root}-${i}`;
}

/** Thêm mới (không có id) hoặc cập nhật. Phiên bản và ảnh được thay toàn bộ theo form. Trả về id + slug. */
export async function saveProduct(input: ProductInput): Promise<{ id: string; slug: string }> {
  const slug = await uniqueSlug(input.slug || slugify(input.name), input.id);
  const attributes = Object.fromEntries(Object.entries(input.attributes).filter(([, v]) => v !== ""));
  const defaultIndex = Math.max(0, input.variants.findIndex((v) => v.isDefault));
  let removedImages: string[] = [];

  const id = await withTransaction(async (db) => {
    const values = [
      input.category, input.name, slug, input.brand || null, input.shortDescription, input.description,
      JSON.stringify(attributes), input.isFeatured, input.isVisible, input.hidePrice, input.stockStatus,
    ];
    let productId: string;
    if (input.id) {
      const res = await db.query(
        `update products set category_id = $1, name = $2, slug = $3, brand = $4, short_description = $5, description = $6,
                attributes = $7, is_featured = $8, is_visible = $9, hide_price = $10, stock_status = $11
         where id = $12 and deleted_at is null returning id`,
        [...values, input.id],
      );
      if (res.rowCount === 0) throw new Error("Sản phẩm không tồn tại hoặc đã bị xóa");
      productId = input.id;
      const old = await db.query<{ url: string }>("select url from product_images where product_id = $1", [productId]);
      const keep = new Set(input.images.map((i) => i.url));
      removedImages = old.rows.map((r) => r.url).filter((u) => !keep.has(u));
    } else {
      const res = await db.query<{ id: string }>(
        `insert into products (category_id, name, slug, brand, short_description, description, attributes,
                               is_featured, is_visible, hide_price, stock_status, sort_order)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, (select coalesce(min(sort_order), 0) - 1 from products))
         returning id`,
        values,
      );
      productId = res.rows[0].id;
    }

    await db.query("delete from product_variants where product_id = $1", [productId]);
    for (const [i, v] of input.variants.entries()) {
      await db.query(
        "insert into product_variants (product_id, name, price, is_default, sort_order) values ($1, $2, $3, $4, $5)",
        [productId, v.name, v.price, i === defaultIndex, i + 1],
      );
    }
    await db.query("delete from product_images where product_id = $1", [productId]);
    for (const [i, img] of input.images.entries()) {
      await db.query("insert into product_images (product_id, url, alt, sort_order) values ($1, $2, $3, $4)", [
        productId, img.url, img.alt || input.name, i + 1,
      ]);
    }
    return productId;
  });

  // Chỉ xóa file sau khi lưu database thành công.
  await Promise.all(removedImages.map(deleteUploadedImage));
  return { id, slug };
}

export async function setProductFlags(id: string, flags: Partial<{ isVisible: boolean; isFeatured: boolean }>) {
  if (flags.isVisible !== undefined) await query("update products set is_visible = $2 where id = $1", [id, flags.isVisible]);
  if (flags.isFeatured !== undefined) await query("update products set is_featured = $2 where id = $1", [id, flags.isFeatured]);
}

export async function moveToTrash(id: string) {
  await query("update products set deleted_at = now() where id = $1 and deleted_at is null", [id]);
}

/** Khôi phục; nếu slug đã bị sản phẩm khác dùng trong lúc nằm thùng rác thì đổi slug. */
export async function restoreFromTrash(id: string) {
  const [p] = await query<{ slug: string }>("select slug from products where id = $1 and deleted_at is not null", [id]);
  if (!p) return;
  const slug = await uniqueSlug(p.slug, id);
  await query("update products set deleted_at = null, slug = $2 where id = $1", [id, slug]);
}

/** Xóa vĩnh viễn (kèm phiên bản, ảnh trong database và file ảnh trên đĩa). */
export async function deleteForever(ids: string[]) {
  if (ids.length === 0) return 0;
  const images = await query<{ url: string }>("select url from product_images where product_id = any($1)", [ids]);
  const res = await query<{ id: string }>("delete from products where id = any($1) and deleted_at is not null returning id", [ids]);
  await Promise.all(images.map((i) => deleteUploadedImage(i.url)));
  return res.length;
}

/** Tự xóa vĩnh viễn sản phẩm nằm thùng rác quá TRASH_DAYS ngày (gọi khi mở trang tổng quan). */
export async function purgeOldTrash() {
  const old = await query<{ id: string }>(
    `select id from products where deleted_at < now() - make_interval(days => $1)`,
    [TRASH_DAYS],
  );
  return deleteForever(old.map((r) => r.id));
}

export async function getDashboardStats() {
  const [s] = await query<{
    total: number; visible: number; hidden: number; featured: number; trash: number;
    perfume: number; fresh: number; soap: number; outOfStock: number; preorder: number;
  }>(`
    select count(*) filter (where p.deleted_at is null)::int as total,
           count(*) filter (where p.deleted_at is null and p.is_visible)::int as visible,
           count(*) filter (where p.deleted_at is null and not p.is_visible)::int as hidden,
           count(*) filter (where p.deleted_at is null and p.is_featured)::int as featured,
           count(*) filter (where p.deleted_at is not null)::int as trash,
           count(*) filter (where p.deleted_at is null and c.slug = 'nuoc-hoa')::int as perfume,
           count(*) filter (where p.deleted_at is null and c.slug = 'hoa-tuoi')::int as fresh,
           count(*) filter (where p.deleted_at is null and c.slug = 'hoa-sap')::int as soap,
           count(*) filter (where p.deleted_at is null and p.stock_status = 'out_of_stock')::int as "outOfStock",
           count(*) filter (where p.deleted_at is null and p.stock_status = 'preorder')::int as preorder
    from products p join categories c on c.id = p.category_id`);
  const recent = await query<AdminProductRow>(`${ROW_SQL} where p.deleted_at is null order by p.updated_at desc limit 6`);
  return { ...s, recent };
}
