"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { categories } from "@/config/site";
import type { AdminProductRow } from "@/lib/admin/products";
import { deleteForeverAction, restoreProductAction } from "../actions";

function daysLeft(deletedAt: string, days: number) {
  const left = days - Math.floor((Date.now() - new Date(deletedAt).getTime()) / 86_400_000);
  return Math.max(0, left);
}

export function TrashList({ items, days }: { items: AdminProductRow[]; days: number }) {
  const [rows, setRows] = useState(items);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (ids: string[], action: () => Promise<{ ok: boolean; message?: string; error?: string }>) =>
    start(async () => {
      const res = await action();
      setMsg(res.ok ? (res.message ?? null) : (res.error ?? "Lỗi"));
      if (res.ok) setRows((rs) => rs.filter((r) => !ids.includes(r.id)));
    });

  if (rows.length === 0) return <p className="admin-card text-center text-charcoal/60">{msg ?? "Thùng rác trống."}</p>;

  return (
    <div className="flex flex-col gap-3">
      {msg && <p role="status" className="rounded-lg bg-white px-3 py-2 text-[14px] shadow-soft">{msg}</p>}
      <ul className="flex flex-col gap-2">
        {rows.map((p) => (
          <li key={p.id} className="admin-card flex flex-wrap items-center gap-3 !p-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-charcoal/5 grayscale">
              {p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{p.name}</span>
              <span className="admin-hint">
                {categories[p.category].name} · còn {daysLeft(p.deletedAt!, days)} ngày trước khi xóa hẳn
              </span>
            </span>
            <div className="flex gap-2">
              <button type="button" className="admin-btn admin-btn-ghost" disabled={pending} onClick={() => run([p.id], () => restoreProductAction(p.id))}>
                <RotateCcw className="size-4" /> Khôi phục
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={pending}
                onClick={() => {
                  if (confirm(`Xóa VĨNH VIỄN "${p.name}" và toàn bộ ảnh?\nKhông thể khôi phục.`)) run([p.id], () => deleteForeverAction([p.id]));
                }}
              >
                <Trash2 className="size-4" /> Xóa hẳn
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="admin-btn admin-btn-danger w-fit"
        disabled={pending}
        onClick={() => {
          if (confirm(`Xóa VĨNH VIỄN cả ${rows.length} sản phẩm trong thùng rác?\nKhông thể khôi phục.`)) {
            const ids = rows.map((r) => r.id);
            run(ids, () => deleteForeverAction(ids));
          }
        }}
      >
        <Trash2 className="size-4" /> Dọn sạch thùng rác
      </button>
    </div>
  );
}
