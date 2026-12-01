import "server-only";
import { query, withTransaction } from "@/lib/db";
import { slugify } from "./product-schema";
import type { CollectionInput } from "./collection-schema";

export type AdminCollectionRow = {
  id: string; name: string; slug: string; imageUrl: string; isVisible: boolean; productCount: number; sortOrder: number;
};

export async function listCollections() {
  return query<AdminCollectionRow>(
    `select c.id, c.name, c.slug, c.image_url as "imageUrl", c.is_visible as "isVisible", c.sort_order as "sortOrder",
            (select count(*) from collection_products cp join products p on p.id = cp.product_id and p.deleted_at is null
             where cp.collection_id = c.id)::int as "productCount"
     from collections c order by c.sort_order, c.name`,
  );
}

export async function getCollectionForEdit(id: string): Promise<(CollectionInput & { id: string }) | null> {
  const [row] = await query<{ c: CollectionInput & { id: string } }>(
    `select jsonb_build_object(
       'id', c.id, 'name', c.name, 'slug', c.slug, 'eyebrow', coalesce(c.eyebrow, ''), 'description', c.description,
       'imageUrl', c.image_url, 'highlights', to_jsonb(c.highlights), 'isVisible', c.is_visible,
       'productIds', coalesce((select jsonb_agg(cp.product_id order by cp.sort_order)
                               from collection_products cp join products p on p.id = cp.product_id and p.deleted_at is null
                               where cp.collection_id = c.id), '[]'::jsonb)) as c
     from collections c where c.id = $1`,
    [id],
  );
  return row?.c ?? null;
}

export async function saveCollection(input: CollectionInput): Promise<string> {
  const base = input.slug || slugify(input.name) || "bo-suu-tap";
  const taken = new Set(
    (await query<{ slug: string }>("select slug from collections where id is distinct from $1", [input.id ?? null])).map((r) => r.slug),
  );
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;

  return withTransaction(async (db) => {
    const values = [input.name, slug, input.eyebrow || null, input.description, input.imageUrl, input.highlights, input.isVisible];
    let id: string;
    if (input.id) {
      const res = await db.query(
        `update collections set name = $1, slug = $2, eyebrow = $3, description = $4, image_url = $5, highlights = $6, is_visible = $7
         where id = $8`,
        [...values, input.id],
      );
      if (res.rowCount === 0) throw new Error("Bộ sưu tập không tồn tại");
      id = input.id;
    } else {
      const res = await db.query<{ id: string }>(
        `insert into collections (name, slug, eyebrow, description, image_url, highlights, is_visible, sort_order)
         values ($1, $2, $3, $4, $5, $6, $7, (select coalesce(max(sort_order), 0) + 1 from collections)) returning id`,
        values,
      );
      id = res.rows[0].id;
    }
    await db.query("delete from collection_products where collection_id = $1", [id]);
    const unique = [...new Set(input.productIds)];
    for (const [i, pid] of unique.entries()) {
      await db.query(
        `insert into collection_products (collection_id, product_id, sort_order)
         select $1, $2, $3 where exists (select 1 from products where id = $2 and deleted_at is null)`,
        [id, pid, i],
      );
    }
    return id;
  });
}

export async function deleteCollection(id: string) {
  await query("delete from collections where id = $1", [id]);
}

/** Đổi thứ tự hiển thị: ids theo thứ tự mới. */
export async function reorderCollections(ids: string[]) {
  await withTransaction(async (db) => {
    for (const [i, id] of ids.entries()) await db.query("update collections set sort_order = $2 where id = $1", [id, i]);
  });
}
