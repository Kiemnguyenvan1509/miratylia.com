import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/session";
import { listProducts } from "@/lib/admin/products";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProductTable } from "./ProductTable";
import { LinkPending } from "@/components/admin/loading";

export const metadata: Metadata = { title: "Sản phẩm" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/san-pham">) {
  await requireAdmin();
  const [products, sp] = await Promise.all([listProducts(), searchParams]);
  return (
    <>
      <PageTitle
        title="Sản phẩm"
        description={`${products.length} sản phẩm`}
        actions={
          <Link href="/admin/san-pham/moi" className="admin-btn admin-btn-primary">
            <Plus className="size-4" /> Thêm sản phẩm <LinkPending />
          </Link>
        }
      />
      <ProductTable
        products={products}
        initialCategory={typeof sp.dm === "string" ? sp.dm : ""}
        initialStatus={typeof sp.tt === "string" ? sp.tt : ""}
      />
    </>
  );
}
