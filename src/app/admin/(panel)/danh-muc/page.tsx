import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { getSiteContent } from "@/lib/content";
import { PageTitle } from "@/components/admin/PageTitle";
import { CategoryPagesForm } from "./CategoryPagesForm";

export const metadata: Metadata = { title: "Trang danh mục" };

export default async function CategoryPagesAdminPage() {
  await requireAdmin();
  const content = await getSiteContent();
  return (
    <>
      <PageTitle title="Trang danh mục" description="Nội dung trang Nước hoa, Hoa tươi, Hoa sáp. 3 nhóm cố định theo thiết kế (màu, menu)." />
      <CategoryPagesForm initial={content.categoryPages} />
    </>
  );
}
