import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/session";
import { listPosts } from "@/lib/admin/posts";
import { PageTitle } from "@/components/admin/PageTitle";
import { PostList } from "./PostList";

export const metadata: Metadata = { title: "Cẩm nang" };

export default async function PostsAdminPage() {
  await requireAdmin();
  const posts = await listPosts();
  return (
    <>
      <PageTitle
        title="Cẩm nang"
        description="Bài viết chia sẻ kinh nghiệm chọn nước hoa, chăm hoa, chọn quà. Bài nháp khách chưa thấy."
        actions={
          <Link href="/admin/cam-nang/moi" className="admin-btn admin-btn-primary">
            <Plus className="size-4" /> Viết bài mới
          </Link>
        }
      />
      <PostList posts={posts} />
    </>
  );
}
