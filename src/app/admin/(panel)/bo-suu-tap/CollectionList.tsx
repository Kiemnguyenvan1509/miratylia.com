"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import type { AdminCollectionRow } from "@/lib/admin/collections";
import { reorderCollectionsAction } from "../actions";

export function CollectionList({ items }: { items: AdminCollectionRow[] }) {
  const [rows, setRows] = useState(items);
  const [, start] = useTransition();

  const move = (from: number, to: number) => {
    const next = [...rows];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setRows(next);
    start(async () => {
      await reorderCollectionsAction(next.map((r) => r.id));
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {rows.map((c, i) => (
          <li key={c.id} className={`admin-card flex items-center gap-3 !p-3 ${c.isVisible ? "" : "opacity-70"}`}>
            <Link href={`/admin/bo-suu-tap/${c.id}`} className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
              <Image src={c.imageUrl} alt="" fill sizes="80px" className="object-cover" />
            </Link>
            <Link href={`/admin/bo-suu-tap/${c.id}`} className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{c.name}</span>
              <span className="admin-hint">{c.productCount} sản phẩm{c.isVisible ? "" : " · đang ẩn"}</span>
            </Link>
            <button type="button" aria-label="Lên" disabled={i === 0} onClick={() => move(i, i - 1)} className="flex size-10 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="Xuống" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)} className="flex size-10 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowDown className="size-4" /></button>
          </li>
        ))}
      </ul>
      <Link href="/admin/bo-suu-tap/moi" className="admin-btn admin-btn-primary w-fit">
        <Plus className="size-4" /> Thêm bộ sưu tập
      </Link>
    </div>
  );
}
