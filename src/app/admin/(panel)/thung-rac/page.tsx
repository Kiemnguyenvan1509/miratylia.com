import type { Metadata } from "next";
import { categories } from "@/config/site";
import { postCategories } from "@/config/blog";
import { requireAdmin } from "@/lib/admin/session";
import { listTrash, TRASH_DAYS } from "@/lib/admin/products";
import { listPostTrash } from "@/lib/admin/posts";
import { PageTitle } from "@/components/admin/PageTitle";
import { TrashList } from "./TrashList";
import { deleteForeverAction, deletePostsForeverAction, restorePostAction, restoreProductAction } from "../actions";

export const metadata: Metadata = { title: "Thùng rác" };

export default async function TrashPage() {
  await requireAdmin();
  const [products, posts] = await Promise.all([listTrash(), listPostTrash()]);
  return (
    <>
      <PageTitle title="Thùng rác" description={`Sản phẩm và bài viết đã xóa được giữ ${TRASH_DAYS} ngày rồi tự xóa hẳn (kèm ảnh).`} />
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-[20px]">Sản phẩm</h2>
        <TrashList
          items={products.map((p) => ({ id: p.id, name: p.name, image: p.image, subtitle: categories[p.category].name, deletedAt: p.deletedAt! }))}
          days={TRASH_DAYS}
          noun="sản phẩm"
          restore={restoreProductAction}
          deleteForever={deleteForeverAction}
        />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-[20px]">Bài viết Cẩm nang</h2>
        <TrashList
          items={posts.map((p) => ({ id: p.id, name: p.title, image: p.coverUrl, subtitle: postCategories[p.category].name, deletedAt: p.deletedAt! }))}
          days={TRASH_DAYS}
          noun="bài viết"
          restore={restorePostAction}
          deleteForever={deletePostsForeverAction}
        />
      </section>
    </>
  );
}
