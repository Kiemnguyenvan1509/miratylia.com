import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { listProductOptions } from "@/lib/admin/products";
import { getSiteContent } from "@/lib/content";
import { PageTitle } from "@/components/admin/PageTitle";
import { HomeForm } from "./HomeForm";

export const metadata: Metadata = { title: "Trang chủ" };

export default async function HomeAdminPage() {
  await requireAdmin();
  const [content, options] = await Promise.all([getSiteContent(), listProductOptions()]);
  return (
    <>
      <PageTitle title="Trang chủ" description="Chữ, ảnh và sản phẩm hiển thị trên trang chủ." />
      <HomeForm initial={content.home} options={options} />
    </>
  );
}
