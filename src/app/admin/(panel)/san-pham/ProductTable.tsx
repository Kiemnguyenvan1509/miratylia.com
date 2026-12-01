"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Search, Star, Trash2 } from "lucide-react";
import { categories, type CategorySlug } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { normalize } from "@/lib/search";
import { STOCK_LABELS } from "@/lib/product";
import type { AdminProductRow } from "@/lib/admin/products";
import { setProductFlagsAction, trashProductAction } from "../actions";

const STATUS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "hien", label: "Đang hiển thị" },
  { value: "an", label: "Đang ẩn" },
  { value: "noi-bat", label: "Nổi bật" },
  { value: "kho", label: "Hết hàng / đặt trước" },
];

export function ProductTable({
  products, initialCategory, initialStatus,
}: { products: AdminProductRow[]; initialCategory: string; initialStatus: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(initialCategory);
  const [status, setStatus] = useState(initialStatus);
  const [rows, setRows] = useState(products);
  const [msg, setMsg] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const visible = useMemo(() => {
    const terms = normalize(q);
    return rows.filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!terms || normalize(`${p.name} ${p.brand ?? ""}`).includes(terms)) &&
        (status === "" ||
          (status === "hien" && p.isVisible) ||
          (status === "an" && !p.isVisible) ||
          (status === "noi-bat" && p.isFeatured) ||
          (status === "kho" && p.stockStatus !== "in_stock")),
    );
  }, [rows, q, cat, status]);

  function patch(id: string, change: Partial<AdminProductRow>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...change } : r)));
  }

  function toggle(p: AdminProductRow, key: "isVisible" | "isFeatured") {
    const next = !p[key];
    patch(p.id, { [key]: next });
    startTransition(async () => {
      const res = await setProductFlagsAction(p.id, { [key]: next });
      if (!res.ok) {
        patch(p.id, { [key]: !next });
        setMsg(res.error);
      }
    });
  }

  function trash(p: AdminProductRow) {
    if (!confirm(`Chuyển "${p.name}" vào thùng rác?\nCó thể khôi phục trong 30 ngày.`)) return;
    setRows((rs) => rs.filter((r) => r.id !== p.id));
    startTransition(async () => {
      const res = await trashProductAction(p.id);
      setMsg(res.ok ? (res.message ?? null) : res.error);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="admin-card flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-charcoal/40" />
          <input className="admin-input pl-9" placeholder="Tìm tên, thương hiệu…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="admin-input sm:w-48" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Danh mục">
          <option value="">Tất cả danh mục</option>
          {(Object.keys(categories) as CategorySlug[]).map((s) => (
            <option key={s} value={s}>{categories[s].name}</option>
          ))}
        </select>
        <select className="admin-input sm:w-52" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Trạng thái">
          {STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {msg && <p role="status" className="rounded-lg bg-white px-3 py-2 text-[14px] shadow-soft">{msg}</p>}

      <ul className="flex flex-col gap-2">
        {visible.map((p) => (
          <li key={p.id} className={`admin-card flex items-center gap-3 !p-3 ${p.isVisible ? "" : "opacity-70"}`}>
            <Link href={`/admin/san-pham/${p.id}`} className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
              {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />}
            </Link>
            <Link href={`/admin/san-pham/${p.id}`} className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold">{p.name}</span>
              <span className="block truncate text-[13px] text-charcoal/60">
                <span className="mr-1 inline-block size-2 rounded-full align-middle" style={{ background: categories[p.category].accent }} />
                {categories[p.category].name}
                {p.brand ? ` · ${p.brand}` : ""}
              </span>
              <span className="flex flex-wrap items-center gap-x-2 text-[14px]">
                <span className="font-medium">
                  {p.minPrice === null ? "Chưa có giá" : `${p.variantCount > 1 ? "Từ " : ""}${formatPrice(p.minPrice)}`}
                </span>
                {p.hidePrice && <Badge>Ẩn giá</Badge>}
                {p.stockStatus !== "in_stock" && <Badge>{STOCK_LABELS[p.stockStatus]}</Badge>}
                {!p.isVisible && <Badge>Đang ẩn</Badge>}
              </span>
            </Link>
            <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <button type="button" onClick={() => toggle(p, "isFeatured")} title={p.isFeatured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"} aria-label={p.isFeatured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"} aria-pressed={p.isFeatured}
                className={`flex size-10 items-center justify-center rounded-lg border ${p.isFeatured ? "border-amber-300 bg-amber-50 text-amber-600" : "border-charcoal/15 text-charcoal/40"}`}>
                <Star className="size-4" fill={p.isFeatured ? "currentColor" : "none"} />
              </button>
              <button type="button" onClick={() => toggle(p, "isVisible")} title={p.isVisible ? "Ẩn khỏi website" : "Hiện trên website"} aria-label={p.isVisible ? "Ẩn khỏi website" : "Hiện trên website"}
                className="flex size-10 items-center justify-center rounded-lg border border-charcoal/15">
                {p.isVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <Link href={`/admin/san-pham/${p.id}`} aria-label="Sửa" className="hidden size-10 items-center justify-center rounded-lg border border-charcoal/15 sm:flex">
                <Pencil className="size-4" />
              </Link>
              <button type="button" onClick={() => trash(p)} aria-label="Xóa" title="Chuyển vào thùng rác"
                className="hidden size-10 items-center justify-center rounded-lg border border-red-200 text-red-700 sm:flex">
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
        {visible.length === 0 && <li className="admin-card text-center text-charcoal/60">Không có sản phẩm phù hợp.</li>}
      </ul>
    </div>
  );
}

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full bg-charcoal/8 px-2 py-0.5 text-[12px] font-medium text-charcoal/80">{children}</span>
);
