"use client";

import { useState } from "react";
import { categories, type CategorySlug } from "@/config/site";
import { ABOUT_TEASER_ICONS, type HomeContent } from "@/lib/content/schema";
import { Field, FormErrorsProvider, ListEditor, SaveBar, Section, Select, TextArea, TextInput, makeBinder, useSaver } from "@/components/admin/form";
import { ImageField } from "@/components/admin/images";
import { ProductPicker, type ProductOption } from "@/components/admin/ProductPicker";
import { saveSettingsAction } from "../actions";

const SLUGS = Object.keys(categories) as CategorySlug[];
const ICON_LABELS: Record<(typeof ABOUT_TEASER_ICONS)[number], string> = { leaf: "Chiếc lá", sparkles: "Lấp lánh", heart: "Trái tim" };

export function HomeForm({ initial, options }: { initial: HomeContent; options: ProductOption[] }) {
  const { value, setValue, errors, status, pending, dirty, save } = useSaver(initial);
  const { bind, name } = makeBinder(value, setValue, "home");
  const [tab, setTab] = useState<CategorySlug>("nuoc-hoa");

  /** Ô chữ một dòng / nhiều dòng gắn theo đường dẫn. */
  const T = ({ label, path, multiline, hint, max = 200 }: { label: string; path: string; multiline?: boolean; hint?: string; max?: number }) => (
    <Field label={label} name={name(path)} hint={hint}>
      {multiline ? <TextArea {...bind(path)} rows={3} maxLength={max} /> : <TextInput {...bind(path)} maxLength={max} />}
    </Field>
  );

  const c = `categories.${tab}`;

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <Section title="Ảnh lớn đầu trang (hero)" description="Ảnh biển toàn chiều ngang + tiêu đề thương hiệu.">
          <Field label="Ảnh" name={name("hero.image")} hint="Ảnh ngang, rộng ít nhất 1600px.">
            <ImageField {...bind("hero.image")} name={name("hero.image")} aspect="aspect-[16/9]" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Mô tả ảnh (cho người khiếm thị, SEO)", path: "hero.imageAlt" })}
            {T({ label: "Dòng nhỏ trên tiêu đề", path: "hero.badge", max: 80 })}
            {T({ label: "Tiêu đề dòng 1", path: "hero.titleLine1", max: 80 })}
            {T({ label: "Tiêu đề dòng 2 (chữ nghiêng)", path: "hero.titleLine2", max: 80 })}
          </div>
          {T({ label: "Đoạn giới thiệu", path: "hero.description", multiline: true, max: 400 })}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Chữ trên nút chính", path: "hero.primaryCta.label", max: 40 })}
            {T({ label: "Link nút chính", path: "hero.primaryCta.href", hint: "#nuoc-hoa = cuộn tới phần Nước hoa; /bo-suu-tap = mở trang Bộ sưu tập" })}
          </div>
          <Field label="3 điểm nhấn dưới nút" name={name("hero.highlights")}>
            <ListEditor
              {...{ items: value.hero.highlights, onChange: bind<HomeContent["hero"]["highlights"]>("hero.highlights").onChange }}
              max={3}
              addLabel="Thêm điểm nhấn"
              create={() => ({ title: "", text: "" })}
              render={(_, __, i) => (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {T({ label: "Tiêu đề", path: `hero.highlights.${i}.title`, max: 40 })}
                  {T({ label: "Mô tả", path: `hero.highlights.${i}.text`, max: 60 })}
                </div>
              )}
            />
          </Field>
        </Section>

        <Section title="3 khu danh mục" description="Mỗi khu: ảnh chủ đề lớn, 2 sản phẩm nổi bật và carousel sản phẩm.">
          <div role="tablist" className="flex flex-wrap gap-2">
            {SLUGS.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={tab === s}
                onClick={() => setTab(s)}
                className={`admin-btn ${tab === s ? "admin-btn-primary" : "admin-btn-ghost"}`}
              >
                {categories[s].name}
              </button>
            ))}
          </div>
          <div key={tab} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {T({ label: "Dòng nhỏ trên tiêu đề", path: `${c}.eyebrow`, max: 80 })}
              {T({ label: "Tiêu đề khu", path: `${c}.title`, max: 120 })}
            </div>
            {T({ label: "Đoạn giới thiệu", path: `${c}.intro`, multiline: true, max: 600 })}
            <Field label="Ảnh chủ đề" name={name(`${c}.theme.image`)}>
              <ImageField {...bind(`${c}.theme.image`)} name={name(`${c}.theme.image`)} aspect="aspect-[4/5]" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {T({ label: "Mô tả ảnh", path: `${c}.theme.alt` })}
              {T({ label: "Dòng nhỏ trên ảnh", path: `${c}.theme.eyebrow`, max: 80 })}
              {T({ label: "Tiêu đề trên ảnh", path: `${c}.theme.title`, max: 120 })}
              {T({ label: "Chữ trên nút Zalo", path: `${c}.theme.zaloLabel`, max: 60 })}
            </div>
            {T({ label: "Mô tả trên ảnh", path: `${c}.theme.description`, multiline: true, max: 400 })}
            <Field label="2 sản phẩm nổi bật (cạnh ảnh chủ đề)" name={name(`${c}.featuredIds`)}>
              <ProductPicker options={options} category={tab} max={2} {...pickerBind(bind<string[]>(`${c}.featuredIds`))} />
            </Field>
            {T({ label: "Tiêu đề carousel", path: `${c}.carouselTitle`, max: 80 })}
            <Field label="Sản phẩm trong carousel" name={name(`${c}.carouselIds`)}>
              <ProductPicker options={options} category={tab} {...pickerBind(bind<string[]>(`${c}.carouselIds`))} />
            </Field>
          </div>
        </Section>

        <Section title="Bộ sưu tập nổi bật">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Dòng nhỏ", path: "collectionTeaser.eyebrow", max: 80 })}
            {T({ label: "Tiêu đề", path: "collectionTeaser.title", max: 120 })}
          </div>
          {T({ label: "Giới thiệu", path: "collectionTeaser.intro", multiline: true, max: 400 })}
          <Field label="Sản phẩm" name={name("collectionTeaser.productIds")}>
            <ProductPicker options={options} {...pickerBind(bind<string[]>("collectionTeaser.productIds"))} />
          </Field>
        </Section>

        <Section title="Giới thiệu ngắn về cửa hàng">
          <Field label="Ảnh" name={name("aboutTeaser.image")}>
            <ImageField {...bind("aboutTeaser.image")} name={name("aboutTeaser.image")} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Mô tả ảnh", path: "aboutTeaser.imageAlt" })}
            {T({ label: "Câu trích dẫn trên ảnh", path: "aboutTeaser.quote" })}
            {T({ label: "Dòng nhỏ", path: "aboutTeaser.eyebrow", max: 80 })}
            {T({ label: "Tiêu đề", path: "aboutTeaser.title", max: 160 })}
          </div>
          {T({ label: "Đoạn giới thiệu", path: "aboutTeaser.description", multiline: true, max: 600 })}
          <Field label="Giá trị (tối đa 3)" name={name("aboutTeaser.values")}>
            <ListEditor
              items={value.aboutTeaser.values}
              onChange={bind<HomeContent["aboutTeaser"]["values"]>("aboutTeaser.values").onChange}
              max={3}
              addLabel="Thêm giá trị"
              create={() => ({ icon: "leaf" as const, title: "", text: "" })}
              render={(_, __, i) => (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[10rem_1fr]">
                  <Field label="Biểu tượng" name={name(`aboutTeaser.values.${i}.icon`)}>
                    <Select {...bind<(typeof ABOUT_TEASER_ICONS)[number]>(`aboutTeaser.values.${i}.icon`)} options={ABOUT_TEASER_ICONS.map((v) => ({ value: v, label: ICON_LABELS[v] }))} />
                  </Field>
                  {T({ label: "Tiêu đề", path: `aboutTeaser.values.${i}.title`, max: 40 })}
                  <div className="sm:col-span-2">{T({ label: "Mô tả", path: `aboutTeaser.values.${i}.text`, max: 160 })}</div>
                </div>
              )}
            />
          </Field>
        </Section>

        <Section title="Dải tư vấn Zalo (cuối trang)">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Dòng nhỏ", path: "zaloCta.badge", max: 80 })}
            {T({ label: "Tiêu đề dòng 1", path: "zaloCta.titleLine1", max: 120 })}
            {T({ label: "Tiêu đề dòng 2", path: "zaloCta.titleLine2", max: 120 })}
          </div>
          {T({ label: "Mô tả", path: "zaloCta.description", multiline: true, max: 400 })}
          <Field label="Cam kết ngắn (tối đa 4)" name={name("zaloCta.trust")}>
            <ListEditor
              items={value.zaloCta.trust}
              onChange={bind<string[]>("zaloCta.trust").onChange}
              max={4}
              addLabel="Thêm cam kết"
              create={() => ""}
              render={(_, __, i) => T({ label: "", path: `zaloCta.trust.${i}`, max: 60 })}
            />
          </Field>
        </Section>

        <SaveBar onSave={() => save((home) => saveSettingsAction({ home }))} pending={pending} dirty={dirty} status={status} />
      </div>
    </FormErrorsProvider>
  );
}

function pickerBind(b: { value: string[]; onChange: (v: string[]) => void }) {
  return { value: b.value, onChange: b.onChange };
}
