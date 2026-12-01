"use client";

import { useState } from "react";
import { categories, type CategorySlug } from "@/config/site";
import type { CategoryPageContent, PriceRange, SiteContent } from "@/lib/content/schema";
import { Field, FormErrorsProvider, ListEditor, PriceInput, SaveBar, Section, TextArea, TextInput, makeBinder, useSaver } from "@/components/admin/form";
import { ImageField } from "@/components/admin/images";
import { saveSettingsAction } from "../actions";

type Pages = SiteContent["categoryPages"];
const SLUGS = Object.keys(categories) as CategorySlug[];

/** Mã mốc giá tự tạo từ khoảng giá (dùng trên URL ?gia=...). */
function rangeId(r: Pick<PriceRange, "min" | "max">) {
  const m = (v?: number) => (v === undefined ? "" : `${Math.round(v / 100_000) / 10}tr`);
  if (r.min === undefined) return `duoi-${m(r.max)}`;
  if (r.max === undefined) return `tren-${m(r.min)}`;
  return `${m(r.min)}-${m(r.max)}`.replace(/tr-/, "-");
}

export function CategoryPagesForm({ initial }: { initial: Pages }) {
  const { value, setValue, errors, status, pending, dirty, save } = useSaver(initial);
  const { bind, name } = makeBinder(value, setValue, "category_pages");
  const [tab, setTab] = useState<CategorySlug>("nuoc-hoa");
  const p = tab;
  const page: CategoryPageContent = value[tab];

  const T = ({ label, path, multiline, max = 200 }: { label: string; path: string; multiline?: boolean; max?: number }) => (
    <Field label={label} name={name(path)}>
      {multiline ? <TextArea {...bind(path)} rows={3} maxLength={max} /> : <TextInput {...bind(path)} maxLength={max} />}
    </Field>
  );

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <div role="tablist" className="flex flex-wrap gap-2">
          {SLUGS.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={tab === s} onClick={() => setTab(s)} className={`admin-btn ${tab === s ? "admin-btn-primary" : "admin-btn-ghost"}`}>
              {categories[s].name}
            </button>
          ))}
        </div>

        <div key={tab} className="flex flex-col gap-4">
          <Section title={`Đầu trang ${categories[tab].name}`} description={`Trang ${categories[tab].href}`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {T({ label: "Dòng nhỏ trên tiêu đề", path: `${p}.eyebrow`, max: 80 })}
              {T({ label: "Tiêu đề trang", path: `${p}.title`, max: 120 })}
            </div>
            {T({ label: "Đoạn giới thiệu (cũng dùng làm mô tả khi chia sẻ link)", path: `${p}.intro`, multiline: true, max: 600 })}
            <Field label="Ảnh đầu trang" name={name(`${p}.image`)}>
              <ImageField {...bind(`${p}.image`)} name={name(`${p}.image`)} />
            </Field>
            {T({ label: "Mô tả ảnh", path: `${p}.imageAlt` })}
          </Section>

          <Section title="Mốc lọc giá" description="Khách lọc sản phẩm theo giá thấp nhất. Bỏ trống ô “Đến” cho mốc cuối (“Từ … trở lên”).">
            <Field label="" name={name(`${p}.priceRanges`)}>
              <ListEditor
                items={page.priceRanges}
                onChange={bind<PriceRange[]>(`${p}.priceRanges`).onChange}
                max={5}
                addLabel="Thêm mốc giá"
                create={() => ({ id: "moi", label: "", min: undefined, max: undefined })}
                render={(r, update, i) => (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="Nhãn hiển thị" name={name(`${p}.priceRanges.${i}.label`)}>
                      <TextInput value={r.label} onChange={(label) => update({ ...r, label })} placeholder="Dưới 2 triệu" maxLength={40} />
                    </Field>
                    <Field label="Từ (giá)" name={name(`${p}.priceRanges.${i}`)}>
                      <PriceInput value={r.min ?? null} onChange={(v) => update({ ...r, min: v ?? undefined, id: rangeId({ min: v ?? undefined, max: r.max }) })} />
                    </Field>
                    <Field label="Đến (giá)">
                      <PriceInput value={r.max ?? null} onChange={(v) => update({ ...r, max: v ?? undefined, id: rangeId({ min: r.min, max: v ?? undefined }) })} />
                    </Field>
                  </div>
                )}
              />
            </Field>
          </Section>

          <Section title="Khung tư vấn cuối trang">
            {T({ label: "Tiêu đề", path: `${p}.consult.title`, max: 120 })}
            {T({ label: "Nội dung", path: `${p}.consult.text`, multiline: true, max: 400 })}
            {T({ label: "Chữ trên nút Zalo", path: `${p}.consult.zaloLabel`, max: 60 })}
          </Section>
        </div>

        <SaveBar onSave={() => save((category_pages) => saveSettingsAction({ category_pages }))} pending={pending} dirty={dirty} status={status} />
      </div>
    </FormErrorsProvider>
  );
}
