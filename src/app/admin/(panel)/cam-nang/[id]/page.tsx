import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { getPostForEdit } from "@/lib/admin/posts";
import { PageTitle } from "@/components/admin/PageTitle";
import { PostForm } from "../PostForm";

export const metadata: Metadata = { title: "Sửa bài viết" };

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/cam-nang/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const post = await getPostForEdit(id);
  if (!post) notFound();
  return (
    <>
      <PageTitle
        title={post.title}
        description={sp.moi ? "Đã lưu bài viết. Bạn có thể tiếp tục chỉnh sửa." : undefined}
        back={{ href: "/admin/cam-nang", label: "Cẩm nang" }}
      />
      <PostForm key={post.id} initial={post} />
    </>
  );
}
