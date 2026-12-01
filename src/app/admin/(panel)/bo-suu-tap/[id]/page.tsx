import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { getCollectionForEdit } from "@/lib/admin/collections";
import { listProductOptions } from "@/lib/admin/products";
import { PageTitle } from "@/components/admin/PageTitle";
import { emptyCollection } from "@/lib/admin/collection-schema";
import { CollectionForm } from "../CollectionForm";

export const metadata: Metadata = { title: "Bộ sưu tập" };

/** /admin/bo-suu-tap/moi → thêm mới; /admin/bo-suu-tap/<id> → sửa. */
export default async function CollectionEditPage({ params }: PageProps<"/admin/bo-suu-tap/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [collection, options] = await Promise.all([id === "moi" ? null : getCollectionForEdit(id), listProductOptions()]);
  if (id !== "moi" && !collection) notFound();
  return (
    <>
      <PageTitle title={collection?.name ?? "Thêm bộ sưu tập"} back={{ href: "/admin/bo-suu-tap", label: "Bộ sưu tập" }} />
      <CollectionForm key={id} initial={collection ?? emptyCollection()} options={options} />
    </>
  );
}
