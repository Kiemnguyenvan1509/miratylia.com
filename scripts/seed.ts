/**
 * Nạp dữ liệu mẫu (src/data/mock/*) vào PostgreSQL.
 *
 *   npm run db:seed            # chỉ chạy khi database chưa có sản phẩm nào
 *   npm run db:seed -- --reset # XÓA toàn bộ danh mục/sản phẩm/bộ sưu tập rồi nạp lại (chỉ dùng ở máy dev)
 *
 * Bảng `settings` chỉ thêm các key còn thiếu, không ghi đè cài đặt admin đã sửa.
 */
import pg from "pg";
import { categories, contact, type CategorySlug } from "@/config/site";
import { categoryPages } from "@/data/mock/categories";
import { mockProducts } from "@/data/mock/products";
import { mockCollections } from "@/data/mock/collections";
import { loadEnv } from "./env.mjs";

loadEnv();
const reset = process.argv.includes("--reset");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL (xem .env.example).");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query("begin");

    const { rows } = await client.query<{ n: number }>("select count(*)::int as n from products");
    if (rows[0].n > 0 && !reset) {
      console.log(`Database đã có ${rows[0].n} sản phẩm → bỏ qua. Dùng --reset để xóa và nạp lại (mất dữ liệu!).`);
      await client.query("rollback");
      return;
    }
    if (reset) {
      await client.query("truncate collection_products, collections, product_images, product_variants, products, categories, banners");
    }

    // Danh mục
    const slugs = Object.keys(categories) as CategorySlug[];
    for (const [i, slug] of slugs.entries()) {
      await client.query(
        `insert into categories (id, slug, name, description, image_url, sort_order) values ($1, $1, $2, $3, $4, $5)`,
        [slug, categories[slug].name, categoryPages[slug].intro, categoryPages[slug].image, i],
      );
    }

    // Sản phẩm + phiên bản + ảnh
    for (const [i, p] of mockProducts.entries()) {
      await client.query(
        `insert into products (id, category_id, name, slug, brand, short_description, description, attributes,
                               is_featured, is_visible, sort_order, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [p.id, p.category, p.name, p.slug, p.brand ?? null, p.shortDescription, p.description,
         JSON.stringify(p.attributes ?? {}), p.isFeatured, p.isVisible, i, p.createdAt],
      );
      for (const v of p.variants) {
        await client.query(
          `insert into product_variants (id, product_id, name, price, is_default, sort_order) values ($1, $2, $3, $4, $5, $6)`,
          [v.id, p.id, v.name, v.price, v.isDefault, v.sortOrder],
        );
      }
      for (const img of p.images) {
        await client.query(
          `insert into product_images (id, product_id, url, alt, sort_order) values ($1, $2, $3, $4, $5)`,
          [img.id, p.id, img.url, img.alt, img.sortOrder],
        );
      }
    }

    // Bộ sưu tập
    for (const [i, c] of mockCollections.entries()) {
      await client.query(
        `insert into collections (id, name, slug, eyebrow, description, image_url, highlights, sort_order)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [c.id, c.name, c.slug, c.eyebrow ?? null, c.description, c.imageUrl, c.highlights ?? [], i],
      );
      for (const [j, productId] of c.productIds.entries()) {
        await client.query(
          `insert into collection_products (collection_id, product_id, sort_order) values ($1, $2, $3)`,
          [c.id, productId, j],
        );
      }
    }

    // Cài đặt (mốc C4 sẽ đọc từ đây thay cho src/config/site.ts)
    const settings: Record<string, unknown> = {
      zalo_oa_url: contact.zaloOaUrl,
      hotline: contact.hotline,
      address: contact.address,
      map_url: contact.mapUrl,
      map_embed_url: contact.mapEmbedUrl,
      opening_hours: contact.openingHours,
      zalo_message_template: contact.zaloMessageTemplate,
      show_prices: contact.showPrices,
      socials: contact.socials,
      policies: contact.policies,
    };
    for (const [key, value] of Object.entries(settings)) {
      await client.query(`insert into settings (key, value) values ($1, $2) on conflict (key) do nothing`, [
        key,
        JSON.stringify(value),
      ]);
    }

    await client.query("commit");
    console.log(
      `Đã nạp ${slugs.length} danh mục, ${mockProducts.length} sản phẩm, ${mockCollections.length} bộ sưu tập, ${Object.keys(settings).length} cài đặt.`,
    );
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
