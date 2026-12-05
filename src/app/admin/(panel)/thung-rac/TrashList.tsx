"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { Spinner } from "@/components/admin/loading";

/** Một mục trong thùng rác (sản phẩm hoặc bài viết). */
export type TrashItem = { id: string; name: string; image: string | null; subtitle: string; deletedAt: string };
type Result = { ok: boolean; message?: string; error?: string };

function daysLeft(deletedAt: string, days: number) {
  const left = days - Math.floor((Date.now() - new Date(deletedAt).getTime()) / 86_400_000);
  return Math.max(0, left);
}

type Busy = { id: string; kind: "restore" | "delete" } | { id: "*"; kind: "purge" };

export function TrashList({
  items, days, noun, restore, deleteForever,
}: {
  items: TrashItem[];
  days: number;
  /** "sản phẩm" / "bài viết" */
  noun: string;
  restore: (id: string) => Promise<Result>;
  deleteForever: (ids: string[]) => Promise<Result>;
}) {
  const [rows, setRows] = useState(items);
  const [msg, setMsg] = useState<string | null>(null);
  /** Các thao tác đang chờ server — mỗi dòng có trạng thái riêng (B6), dọn sạch có trạng thái riêng (B7). */
  const [busy, setBusy] = useState<Busy[]>([]);
  const [, start] = useTransition();

  const isBusy = (id: string, kind?: Busy["kind"]) =>
    busy.some((b) => (b.id === id || b.id === "*") && (!kind || b.kind === kind || b.kind === "purge"));
  const purging = busy.some((b) => b.kind === "purge");

  function run(entry: Busy, ids: string[], action: () => Promise<{ ok: boolean; message?: string; error?: string }>) {
    setBusy((b) => [...b, entry]);
    start(async () => {
      try {
        const res = await action();
        setMsg(res.ok ? (res.message ?? null) : (res.error ?? "Lỗi"));
        if (res.ok) setRows((rs) => rs.filter((r) => !ids.includes(r.id)));
      } catch {
        setMsg("Mất kết nối — thử lại");
      } finally {
        setBusy((b) => b.filter((x) => x !== entry));
      }
    });
  }

  if (rows.length === 0) return <p className="admin-card text-center text-charcoal/60">{msg ?? `Không có ${noun} nào trong thùng rác.`}</p>;

  return (
    <div className="flex flex-col gap-3">
      {msg && <p role="status" className="rounded-lg bg-white px-3 py-2 text-[14px] shadow-soft">{msg}</p>}
      <ul className="flex flex-col gap-2">
        {rows.map((p) => {
          const restoring = isBusy(p.id, "restore") && !purging;
          const deleting = isBusy(p.id, "delete") || purging;
          const rowBusy = restoring || deleting;
          return (
            <li key={p.id} className={`admin-card flex flex-wrap items-center gap-3 !p-3 ${rowBusy ? "opacity-70" : ""}`} aria-busy={rowBusy}>
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-charcoal/5 grayscale">
                {p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className="admin-hint">
                  {p.subtitle} · còn {daysLeft(p.deletedAt, days)} ngày trước khi xóa hẳn
                </span>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  disabled={rowBusy}
                  aria-busy={restoring}
                  onClick={() => run({ id: p.id, kind: "restore" }, [p.id], () => restore(p.id))}
                >
                  {restoring ? <Spinner /> : <RotateCcw className="size-4" />} {restoring ? "Đang khôi phục…" : "Khôi phục"}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-danger"
                  disabled={rowBusy}
                  aria-busy={deleting}
                  onClick={() => {
                    if (confirm(`Xóa VĨNH VIỄN "${p.name}" và toàn bộ ảnh?\nKhông thể khôi phục.`)) {
                      run({ id: p.id, kind: "delete" }, [p.id], () => deleteForever([p.id]));
                    }
                  }}
                >
                  {deleting ? <Spinner /> : <Trash2 className="size-4" />} {deleting ? "Đang xóa…" : "Xóa hẳn"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="admin-btn admin-btn-danger w-fit"
        disabled={busy.length > 0}
        aria-busy={purging}
        onClick={() => {
          if (confirm(`Xóa VĨNH VIỄN cả ${rows.length} ${noun} trong thùng rác?\nKhông thể khôi phục.`)) {
            const ids = rows.map((r) => r.id);
            run({ id: "*", kind: "purge" }, ids, () => deleteForever(ids));
          }
        }}
      >
        {purging ? <Spinner /> : <Trash2 className="size-4" />} {purging ? "Đang xóa tất cả…" : `Xóa hẳn tất cả ${noun}`}
      </button>
    </div>
  );
}
