"use client";

import { ABOUT_VALUE_ICONS, type AboutContent } from "@/lib/content/schema";
import { Field, FormErrorsProvider, ListEditor, SaveBar, Section, Select, TextArea, TextInput, makeBinder, useSaver } from "@/components/admin/form";
import { ImageField } from "@/components/admin/images";
import { saveSettingsAction } from "../actions";

const ICON_LABELS: Record<(typeof ABOUT_VALUE_ICONS)[number], string> = { leaf: "Chiếc lá", hand: "Bàn tay", waves: "Sóng biển", message: "Tin nhắn" };

export function AboutForm({ initial }: { initial: AboutContent }) {
  const { value, setValue, errors, status, pending, dirty, save } = useSaver(initial);
  const { bind, name } = makeBinder(value, setValue, "about");

  const T = ({ label, path, multiline, max = 200, rows = 3 }: { label: string; path: string; multiline?: boolean; max?: number; rows?: number }) => (
    <Field label={label} name={name(path)}>
      {multiline ? <TextArea {...bind(path)} rows={rows} maxLength={max} /> : <TextInput {...bind(path)} maxLength={max} />}
    </Field>
  );

  const imageItem = (base: string) => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Ảnh" name={name(`${base}.src`)} className="sm:col-span-2">
        <ImageField {...bind(`${base}.src`)} name={name(`${base}.src`)} aspect="aspect-[3/4]" />
      </Field>
      {T({ label: "Chú thích", path: `${base}.label`, max: 80 })}
      {T({ label: "Mô tả ảnh", path: `${base}.alt` })}
    </div>
  );

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <Section title="Đầu trang">
          <Field label="Ảnh nền" name={name("hero.image")}>
            <ImageField {...bind("hero.image")} name={name("hero.image")} aspect="aspect-[16/9]" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Mô tả ảnh", path: "hero.imageAlt" })}
            {T({ label: "Dòng nhỏ", path: "hero.eyebrow", max: 80 })}
          </div>
          {T({ label: "Tiêu đề", path: "hero.title", max: 160 })}
          {T({ label: "Giới thiệu", path: "hero.text", multiline: true, max: 600 })}
        </Section>

        <Section title="Câu chuyện thương hiệu" description="Năm thành lập, người sáng lập, lý do mở cửa hàng… viết tự nhiên như kể chuyện.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Dòng nhỏ", path: "story.eyebrow", max: 80 })}
            {T({ label: "Tiêu đề", path: "story.title", max: 120 })}
          </div>
          <Field label="Các đoạn văn" name={name("story.paragraphs")}>
            <ListEditor
              items={value.story.paragraphs}
              onChange={bind<string[]>("story.paragraphs").onChange}
              min={1}
              max={6}
              addLabel="Thêm đoạn"
              itemLabel={(i) => `Đoạn ${i + 1}`}
              create={() => ""}
              render={(_, __, i) => T({ label: "", path: `story.paragraphs.${i}`, multiline: true, max: 1500, rows: 4 })}
            />
          </Field>
          {T({ label: "Câu trích dẫn", path: "story.quote", multiline: true, max: 300 })}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2"><span className="admin-label">Ảnh 1</span>{imageItem("story.images.0")}</div>
            <div className="flex flex-col gap-2"><span className="admin-label">Ảnh 2</span>{imageItem("story.images.1")}</div>
          </div>
        </Section>

        <Section title="Giá trị cốt lõi (tối đa 4)">
          <ListEditor
            items={value.values}
            onChange={bind<AboutContent["values"]>("values").onChange}
            max={4}
            addLabel="Thêm giá trị"
            create={() => ({ icon: "leaf" as const, title: "", text: "" })}
            render={(_, __, i) => (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[10rem_1fr]">
                <Field label="Biểu tượng" name={name(`values.${i}.icon`)}>
                  <Select {...bind<(typeof ABOUT_VALUE_ICONS)[number]>(`values.${i}.icon`)} options={ABOUT_VALUE_ICONS.map((v) => ({ value: v, label: ICON_LABELS[v] }))} />
                </Field>
                {T({ label: "Tiêu đề", path: `values.${i}.title`, max: 60 })}
                <div className="sm:col-span-2">{T({ label: "Mô tả", path: `values.${i}.text`, multiline: true, max: 300, rows: 2 })}</div>
              </div>
            )}
          />
        </Section>

        <Section title="Ảnh cửa hàng (tối đa 3)">
          <ListEditor
            items={value.gallery}
            onChange={bind<AboutContent["gallery"]>("gallery").onChange}
            max={3}
            addLabel="Thêm ảnh"
            create={() => ({ src: "", alt: "", label: "" })}
            render={(_, __, i) => imageItem(`gallery.${i}`)}
          />
        </Section>

        <SaveBar onSave={() => save((about) => saveSettingsAction({ about }))} pending={pending} dirty={dirty} status={status} />
      </div>
    </FormErrorsProvider>
  );
}
