"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, Plus } from "lucide-react";
import type { AdminCollectionRow } from "@/lib/admin/collections";
import { reorderCollectionsAction } from "../actions";
import { LinkPending, Spinner } from "@/components/admin/loading";

export function CollectionList({ items }: { items: AdminCollectionRow[] }) {
  const [rows, setRows] = useState(items);
  /** B9: trạng thái lưu thứ tự — mũi tên bị khóa trong lúc lưu để không đổi chồng. */
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [, start] = useTransition();
  const saving = saveState === "saving";

  const move = (from: number, to: number) => {
    const prev = rows;
    const next = [...rows];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setRows(next);
    setSaveState("saving");
    start(async () => {
      try {
        const res = await reorderCollectionsAction(next.map((r) => r.id));
        if (res.ok) setSaveState("saved");
        else throw new Error();
      } catch {
        setRows(prev);
        setSaveState("error");
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="flex min-h-6 items-center gap-2 text-[14px]">
        {saving && (<><Spinner /> <span className="text-charcoal/60">Đang lưu thứ tự…</span></>)}
        {saveState === "saved" && (<><Check className="size-4 text-green-700" /> <span className="text-green-700">Đã lưu thứ tự</span></>)}
        {saveState === "error" && <span className="font-medium text-red-700">Không lưu được thứ tự — thử lại</span>}
      </p>
      <ul className="flex flex-col gap-2" aria-busy={saving}>
        {rows.map((c, i) => (
          <li key={c.id} className={`admin-card flex items-center gap-3 !p-3 ${c.isVisible ? "" : "opacity-70"}`}>
            <Link href={`/admin/bo-suu-tap/${c.id}`} className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
              <Image src={c.imageUrl} alt="" fill sizes="80px" className="object-cover" />
            </Link>
            <Link href={`/admin/bo-suu-tap/${c.id}`} className="min-w-0 flex-1">
              <span className="flex items-center gap-2"><span className="truncate font-semibold">{c.name}</span><LinkPending /></span>
              <span className="admin-hint">{c.productCount} sản phẩm{c.isVisible ? "" : " · đang ẩn"}</span>
            </Link>
            <button type="button" aria-label="Lên" disabled={i === 0 || saving} onClick={() => move(i, i - 1)} className="flex size-10 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="Xuống" disabled={i === rows.length - 1 || saving} onClick={() => move(i, i + 1)} className="flex size-10 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowDown className="size-4" /></button>
          </li>
        ))}
      </ul>
      <Link href="/admin/bo-suu-tap/moi" className="admin-btn admin-btn-primary w-fit">
        <Plus className="size-4" /> Thêm bộ sưu tập <LinkPending />
      </Link>
    </div>
  );
}
