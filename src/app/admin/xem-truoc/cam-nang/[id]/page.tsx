import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { query } from "@/lib/db";
import { POST_SELECT, toPost } from "@/lib/blog";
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
  const [row] = await query<Parameters<typeof toPost>[0] & { status: string }>(
    `${POST_SELECT.replace("from posts", ", status from posts")} where id = $1 and deleted_at is null`,
    [id],
  );
  if (!row) notFound();
  const post = toPost({ ...row, publishedAt: row.publishedAt ?? new Date().toISOString() });
  return (
    <div className="bg-canvas">
      <div className="fixed inset-x-0 top-0 z-50 flex h-header items-center justify-center gap-3 bg-charcoal px-4 text-center text-[14px] text-white">
        <span>
          Bản xem trước — {row.status === "published" ? "bài đang hiện trên website" : "bài NHÁP, khách chưa thấy"}
        </span>
        <Link href={`/admin/cam-nang/${id}`} className="rounded-md bg-white/15 px-3 py-1 hover:bg-white/25">
          Quay lại sửa
        </Link>
      </div>
      <PostArticle post={post} showZalo={false} />
    </div>
  );
}
