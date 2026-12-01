import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { listTrash, TRASH_DAYS } from "@/lib/admin/products";
import { PageTitle } from "@/components/admin/PageTitle";
import { TrashList } from "./TrashList";

export const metadata: Metadata = { title: "Thùng rác" };

export default async function TrashPage() {
  await requireAdmin();
  const items = await listTrash();
  return (
    <>
      <PageTitle title="Thùng rác" description={`Sản phẩm đã xóa được giữ ${TRASH_DAYS} ngày rồi tự xóa hẳn (kèm ảnh).`} />
      <TrashList items={items} days={TRASH_DAYS} />
    </>
  );
}
