/**
 * Lớp truy cập dữ liệu sản phẩm — đọc từ PostgreSQL (mốc B). Chỉ chạy phía server.
 *
 * Cách hoạt động: toàn bộ sản phẩm đang hiển thị (~50) được đọc bằng MỘT câu SQL rồi cache
 * (`"use cache"`, tag "catalog"). Các hàm còn lại lọc trên dữ liệu đã cache nên không tốn thêm truy vấn.
 * Khi admin sửa dữ liệu (mốc C), gọi `updateTag(CATALOG_TAG)` trong Server Action để website đổi ngay.
 * Nếu sửa thẳng trong database, website tự cập nhật sau tối đa vài giờ (cacheLife "hours").
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CategorySlug } from "@/config/site";
import type { Collection, Product } from "@/types/catalog";
import { query } from "@/lib/db";

export const CATALOG_TAG = "catalog";

// jsonb_strip_nulls: cột NULL (ví dụ brand) bị bỏ khỏi object → khớp kiểu `brand?: string`.
const PRODUCTS_SQL = `
  select jsonb_strip_nulls(jsonb_build_object(
    'id', p.id,
    'category', c.slug,
    'name', p.name,
    'slug', p.slug,
    'brand', p.brand,
    'shortDescription', p.short_description,
    'description', p.description,
    'attributes', p.attributes,
    'isFeatured', p.is_featured,
    'isVisible', p.is_visible,
    'stockStatus', p.stock_status,
    'hidePrice', p.hide_price,
    'createdAt', to_char(p.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'variants', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', v.id, 'name', v.name, 'price', v.price, 'isDefault', v.is_default, 'sortOrder', v.sort_order
      ) order by v.sort_order, v.id)
      from product_variants v where v.product_id = p.id
    ), '[]'::jsonb),
    'images', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'url', i.url, 'alt', i.alt, 'sortOrder', i.sort_order
      ) order by i.sort_order, i.id)
      from product_images i where i.product_id = p.id
    ), '[]'::jsonb)
  )) as product
  from products p
  join categories c on c.id = p.category_id
  where p.is_visible and p.deleted_at is null
  order by p.sort_order, p.created_at desc, p.id
`;

const COLLECTIONS_SQL = `
  select jsonb_strip_nulls(jsonb_build_object(
    'id', col.id,
    'name', col.name,
    'slug', col.slug,
    'eyebrow', col.eyebrow,
    'description', col.description,
    'imageUrl', col.image_url,
    'highlights', case when cardinality(col.highlights) > 0 then to_jsonb(col.highlights) end,
    'productIds', coalesce((
      select jsonb_agg(cp.product_id order by cp.sort_order, cp.product_id)
      from collection_products cp
      join products p on p.id = cp.product_id and p.is_visible and p.deleted_at is null
      where cp.collection_id = col.id
    ), '[]'::jsonb)
  )) as collection
  from collections col
  where col.is_visible
  order by col.sort_order, col.name
`;

async function loadVisibleProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await query<{ product: Product }>(PRODUCTS_SQL);
  return rows.map((r) => r.product);
}

export async function getAllProducts(): Promise<Product[]> {
  return loadVisibleProducts();
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await query<{ collection: Collection }>(COLLECTIONS_SQL);
  return rows.map((r) => r.collection);
}

/** Giữ đúng thứ tự `ids`; bỏ qua id không tồn tại hoặc sản phẩm đang ẩn. */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const byId = new Map((await loadVisibleProducts()).map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
}

export async function getProductsByCategory(category: CategorySlug): Promise<Product[]> {
  return (await loadVisibleProducts()).filter((p) => p.category === category);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await loadVisibleProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getAllProductSlugs(): Promise<string[]> {
  return (await loadVisibleProducts()).map((p) => p.slug);
}

/** Sản phẩm liên quan: cùng danh mục trước, bổ sung sản phẩm nổi bật của danh mục khác. */
export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  const others = (await loadVisibleProducts()).filter((p) => p.id !== product.id);
  const same = others.filter((p) => p.category === product.category);
  const cross = others.filter((p) => p.category !== product.category && p.isFeatured);
  return [...same, ...cross].slice(0, limit);
}

/** Có hiện giá sản phẩm này không: công tắc toàn web BẬT và sản phẩm không bị ẩn giá riêng. */
export { canShowPrice } from "@/lib/product";

// Giữ tương thích cho code server cũ import từ đây.
export { defaultVariant, productHref } from "@/lib/product";
