import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EyeOff, Plus, Star, Tag, Trash2 } from "lucide-react";
import { categories } from "@/config/site";
import { requireAdmin } from "@/lib/admin/session";
import { getDashboardStats, purgeOldTrash, TRASH_DAYS } from "@/lib/admin/products";
import { purgeOldPostTrash } from "@/lib/admin/posts";
import { getPublicSettings } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { PageTitle } from "@/components/admin/PageTitle";
import { LinkPending } from "@/components/admin/loading";

export const metadata: Metadata = { title: "Tổng quan" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  await Promise.all([purgeOldTrash(), purgeOldPostTrash()]);
  const [s, settings] = await Promise.all([getDashboardStats(), getPublicSettings()]);

  const cards = [
    { label: "Nước hoa", value: s.perfume, href: "/admin/san-pham?dm=nuoc-hoa", color: categories["nuoc-hoa"].accent },
    { label: "Hoa tươi", value: s.fresh, href: "/admin/san-pham?dm=hoa-tuoi", color: categories["hoa-tuoi"].accent },
    { label: "Hoa sáp", value: s.soap, href: "/admin/san-pham?dm=hoa-sap", color: categories["hoa-sap"].accent },
  ];

  return (
    <>
      <PageTitle
        title="Tổng quan"
        description={`Xin chào ${admin.email}`}
        actions={
          <Link href="/admin/san-pham/moi" className="admin-btn admin-btn-primary">
            <Plus className="size-4" /> Thêm sản phẩm <LinkPending />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="admin-card flex items-center gap-4 transition-shadow hover:shadow-lift">
            <span className="h-10 w-1.5 rounded-full" style={{ background: c.color }} />
            <span className="flex flex-col">
              <span className="text-[14px] text-charcoal/60">{c.label}</span>
              <span className="text-[28px] font-semibold">{c.value}</span>
            </span>
            <span className="ml-auto"><LinkPending /></span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<EyeOff className="size-5" />} label="Đang ẩn" value={s.hidden} href="/admin/san-pham?tt=an" />
        <Stat icon={<Star className="size-5" />} label="Nổi bật" value={s.featured} href="/admin/san-pham?tt=noi-bat" />
        <Stat icon={<Tag className="size-5" />} label="Hết hàng / đặt trước" value={s.outOfStock + s.preorder} href="/admin/san-pham?tt=kho" />
        <Stat icon={<Trash2 className="size-5" />} label="Thùng rác" value={s.trash} href="/admin/thung-rac" hint={`Tự xóa sau ${TRASH_DAYS} ngày`} />
      </div>

      <Link href="/admin/cai-dat#gia" className="admin-card flex items-center justify-between gap-3 hover:shadow-lift">
        <span className="flex flex-col">
          <span className="flex items-center gap-2 text-[15px] font-semibold">Hiển thị giá trên website <LinkPending /></span>
          <span className="admin-hint">Bấm để đổi trong mục Liên hệ &amp; cài đặt</span>
        </span>
        <span className={`rounded-full px-3 py-1 text-[14px] font-semibold ${settings.showPrices ? "bg-green-100 text-green-800" : "bg-charcoal/10 text-charcoal"}`}>
          {settings.showPrices ? "Đang hiện giá" : "Đang ẩn giá"}
        </span>
      </Link>

      <section className="admin-card flex flex-col gap-3">
        <h2 className="text-[18px] font-semibold">Sửa gần đây</h2>
        <ul className="flex flex-col divide-y divide-charcoal/8">
          {s.recent.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/san-pham/${p.id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
                  {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="admin-hint">
                    {categories[p.category].name} · {p.minPrice === null ? "Chưa có giá" : formatPrice(p.minPrice)}
                    {p.isVisible ? "" : " · đang ẩn"}
                  </span>
                </span>
                <LinkPending />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Stat({ icon, label, value, href, hint }: { icon: React.ReactNode; label: string; value: number; href: string; hint?: string }) {
  return (
    <Link href={href} className="admin-card flex flex-col gap-1 hover:shadow-lift">
      <span className="flex items-center gap-2 text-charcoal/60">{icon}<span className="flex-1 text-[14px]">{label}</span><LinkPending /></span>
      <span className="text-[24px] font-semibold">{value}</span>
      {hint && <span className="admin-hint">{hint}</span>}
    </Link>
  );
}
