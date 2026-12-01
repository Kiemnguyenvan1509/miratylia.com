import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { categorySlugSchema } from "@/lib/content/schema";
import { PageTitle } from "@/components/admin/PageTitle";
import { emptyProduct } from "@/lib/admin/product-schema";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default async function NewProductPage({ searchParams }: PageProps<"/admin/san-pham/moi">) {
  await requireAdmin();
  const dm = categorySlugSchema.safeParse((await searchParams).dm);
  return (
    <>
      <PageTitle title="Thêm sản phẩm" back={{ href: "/admin/san-pham", label: "Sản phẩm" }} />
      <ProductForm initial={emptyProduct(dm.success ? dm.data : undefined)} />
    </>
  );
}
