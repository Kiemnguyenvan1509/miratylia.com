"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { categories } from "@/config/site";
import { normalize } from "@/lib/search";
import type { CategorySlug } from "@/config/site";

export type ProductOption = { id: string; name: string; category: CategorySlug; image: string | null; isVisible: boolean };

/** Chọn và sắp xếp sản phẩm (sản phẩm nổi bật trang chủ, sản phẩm trong bộ sưu tập). */
export function ProductPicker({
  options, value, onChange, max = 40, category,
}: { options: ProductOption[]; value: string[]; onChange: (ids: string[]) => void; max?: number; category?: CategorySlug }) {
  const [q, setQ] = useState("");
  const byId = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);
  const selected = value.map((id) => byId.get(id)).filter((o): o is ProductOption => Boolean(o));
  const candidates = useMemo(() => {
    const terms = normalize(q);
    return options
      .filter((o) => !value.includes(o.id) && (!category || o.category === category))
      .filter((o) => !terms || normalize(o.name).includes(terms))
      .slice(0, 30);
  }, [options, value, q, category]);

  const move = (from: number, to: number) => {
    const next = [...value];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-2">
        {selected.length === 0 && <li className="admin-hint">Chưa chọn sản phẩm nào.</li>}
        {selected.map((o, i) => (
          <li key={o.id} className="flex items-center gap-2 rounded-xl border border-charcoal/10 bg-white p-2">
            <span className="w-6 text-center text-[13px] font-semibold text-charcoal/50">{i + 1}</span>
            <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
              {o.image && <Image src={o.image} alt="" fill sizes="44px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium">{o.name}</span>
              <span className="admin-hint">{categories[o.category].name}{o.isVisible ? "" : " · đang ẩn"}</span>
            </span>
            <button type="button" aria-label="Lên" disabled={i === 0} onClick={() => move(i, i - 1)} className="flex size-9 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="Xuống" disabled={i === selected.length - 1} onClick={() => move(i, i + 1)} className="flex size-9 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30"><ArrowDown className="size-4" /></button>
            <button type="button" aria-label="Bỏ chọn" onClick={() => onChange(value.filter((id) => id !== o.id))} className="flex size-9 items-center justify-center rounded-lg border border-red-200 text-red-700"><X className="size-4" /></button>
          </li>
        ))}
      </ol>

      {value.length < max ? (
        <details className="rounded-xl border border-dashed border-charcoal/20 bg-[#fbfaf8] p-3">
          <summary className="flex cursor-pointer items-center gap-2 text-[15px] font-semibold text-primary">
            <Plus className="size-4" /> Thêm sản phẩm {max < 40 ? `(tối đa ${max})` : ""}
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-charcoal/40" />
              <input className="admin-input pl-9" placeholder="Tìm theo tên…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
              {candidates.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => onChange([...value, o.id])}
                    className="flex w-full items-center gap-2 rounded-lg p-1.5 text-left hover:bg-white"
                  >
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-md bg-charcoal/5">
                      {o.image && <Image src={o.image} alt="" fill sizes="36px" className="object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[15px]">{o.name}</span>
                    <span className="admin-hint shrink-0">{categories[o.category].name}</span>
                  </button>
                </li>
              ))}
              {candidates.length === 0 && <li className="admin-hint p-2">Không còn sản phẩm phù hợp.</li>}
            </ul>
          </div>
        </details>
      ) : (
        <span className="admin-hint">Đã đủ {max} sản phẩm — bỏ bớt để chọn sản phẩm khác.</span>
      )}
    </div>
  );
}
