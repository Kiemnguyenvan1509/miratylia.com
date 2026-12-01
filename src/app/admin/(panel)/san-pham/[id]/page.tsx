import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { getProductForEdit } from "@/lib/admin/products";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/san-pham/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const product = await getProductForEdit(id);
  if (!product) notFound();
  return (
    <>
      <PageTitle
        title={product.name}
        description={sp.moi ? "Đã thêm sản phẩm. Bạn có thể tiếp tục chỉnh sửa." : undefined}
        back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
      />
      {/* key: tải lại form khi đổi sản phẩm */}
      <ProductForm key={product.id} initial={product} savedSlug={product.slug} />
    </>
  );
}
