import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { emptyPost } from "@/lib/blog/schema";
import { PageTitle } from "@/components/admin/PageTitle";
import { PostForm } from "../PostForm";

export const metadata: Metadata = { title: "Viết bài mới" };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Viết bài mới" back={{ href: "/admin/cam-nang", label: "Cẩm nang" }} />
      <PostForm initial={emptyPost()} />
    </>
  );
}
