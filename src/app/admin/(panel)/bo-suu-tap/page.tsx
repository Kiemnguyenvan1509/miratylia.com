import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { listCollections } from "@/lib/admin/collections";
import { PageTitle } from "@/components/admin/PageTitle";
import { CollectionList } from "./CollectionList";

export const metadata: Metadata = { title: "Bộ sưu tập" };

export default async function CollectionsAdminPage() {
  await requireAdmin();
  const items = await listCollections();
  return (
    <>
      <PageTitle title="Bộ sưu tập" description="Chọn sản phẩm từ cả 3 nhóm cho trang Bộ sưu tập. Dùng mũi tên để đổi thứ tự hiển thị." />
      <CollectionList items={items} />
    </>
  );
}
