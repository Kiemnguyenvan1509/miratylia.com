import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { getPostForPreview } from "@/lib/blog";
import { PostArticle } from "@/components/blog/PostArticle";

export const metadata: Metadata = { title: "Xem trước bài viết" };

/**
 * Xem trước bài viết (kể cả bản nháp) đúng giao diện trang khách — chỉ admin đã đăng nhập.
 * Nằm ngoài khung menu admin để giống trang thật.
 */
export default function PostPreviewPage(props: PageProps<"/admin/xem-truoc/cam-nang/[id]">) {
  return (
    <Suspense fallback={null}>
      <Preview {...props} />
    </Suspense>
  );
}

async function Preview({ params }: PageProps<"/admin/xem-truoc/cam-nang/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const found = await getPostForPreview(id);
  if (!found) notFound();
  const { post, status } = found;
  return (
    <div className="bg-canvas">
      <div className="fixed inset-x-0 top-0 z-50 flex h-header items-center justify-center gap-3 bg-charcoal px-4 text-center text-[14px] text-white">
        <span>
          Bản xem trước — {status === "published" ? "bài đang hiện trên website" : "bài NHÁP, khách chưa thấy"}
        </span>
        <Link href={`/admin/cam-nang/${id}`} className="rounded-md bg-white/15 px-3 py-1 hover:bg-white/25">
          Quay lại sửa
        </Link>
      </div>
      <PostArticle post={post} showZalo={false} />
    </div>
  );
}
