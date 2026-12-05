"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Search } from "lucide-react";
import { POST_CATEGORY_SLUGS, postCategories } from "@/config/blog";
import { normalize } from "@/lib/search";
import type { AdminPostRow } from "@/lib/admin/posts";
import { LinkPending } from "@/components/admin/loading";

const dateFmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export function PostList({ posts }: { posts: AdminPostRow[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");

  const visible = useMemo(() => {
    const terms = normalize(q);
    return posts.filter(
      (p) => (!cat || p.category === cat) && (!status || p.status === status) && (!terms || normalize(p.title).includes(terms)),
    );
  }, [posts, q, cat, status]);

  return (
    <div className="flex flex-col gap-3">
      <div className="admin-card flex flex-col gap-3 !p-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-charcoal/40" aria-hidden />
          <input className="admin-input !pl-9" placeholder="Tìm theo tiêu đề…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm bài viết" />
        </label>
        <select className="admin-input sm:w-44" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Lọc chuyên mục">
          <option value="">Tất cả chuyên mục</option>
          {POST_CATEGORY_SLUGS.map((c) => (
            <option key={c} value={c}>{postCategories[c].name}</option>
          ))}
        </select>
        <select className="admin-input sm:w-40" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Lọc trạng thái">
          <option value="">Tất cả trạng thái</option>
          <option value="published">Đã đăng</option>
          <option value="draft">Nháp</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="admin-card text-center text-charcoal/60">
          {posts.length === 0 ? "Chưa có bài viết nào. Bấm “Viết bài mới” để bắt đầu." : "Không có bài viết phù hợp bộ lọc."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/cam-nang/${p.id}`} className="admin-card flex items-center gap-3 !p-3 transition-shadow hover:shadow-lift">
                <span className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
                  {p.coverUrl && <Image src={p.coverUrl} alt="" fill sizes="80px" className="object-cover" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="line-clamp-2 font-semibold">{p.title}</span>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-charcoal/60">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${
                        p.status === "published" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {p.status === "published" ? "Đã đăng" : "Nháp"}
                    </span>
                    {postCategories[p.category].name}
                    <span aria-hidden>·</span>
                    {p.status === "published" && p.publishedAt
                      ? `Đăng ${dateFmt.format(new Date(p.publishedAt))}`
                      : `Sửa ${dateFmt.format(new Date(p.updatedAt))}`}
                  </span>
                </span>
                <Pencil className="size-4 shrink-0 text-charcoal/40" aria-hidden />
                <LinkPending />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
