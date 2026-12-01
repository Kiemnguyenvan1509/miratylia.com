"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import type { CollectionInput } from "@/lib/admin/collection-schema";
import { slugify } from "@/lib/admin/product-schema";
import { Field, FormErrorsProvider, ListEditor, SaveBar, Section, TextArea, TextInput, Toggle, useSaver } from "@/components/admin/form";
import { ImageField } from "@/components/admin/images";
import { ProductPicker, type ProductOption } from "@/components/admin/ProductPicker";
import { deleteCollectionAction, saveCollectionAction } from "../actions";

export const emptyCollection = (): CollectionInput => ({
  name: "", slug: "", eyebrow: "", description: "", imageUrl: "", highlights: [], isVisible: true, productIds: [],
});

export function CollectionForm({ initial, options }: { initial: CollectionInput; options: ProductOption[] }) {
  const router = useRouter();
  const [deleting, start] = useTransition();
  const { value: c, setValue, errors, status, pending, dirty, save, reset } = useSaver(initial);
  const set = <K extends keyof CollectionInput>(k: K, v: CollectionInput[K]) => setValue((prev) => ({ ...prev, [k]: v }));

  async function onSave() {
    const res = await save(saveCollectionAction);
    if (res.ok && res.data) {
      reset({ ...c, id: res.data.id });
      if (!c.id) router.replace(`/admin/bo-suu-tap/${res.data.id}`);
    }
  }

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <Section title="Thông tin">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Tên bộ sưu tập *" name="name">
              <TextInput value={c.name} onChange={(v) => set("name", v)} maxLength={120} />
            </Field>
            <Field label="Dòng phụ" name="eyebrow" hint='Ví dụ: "Quà tặng kỷ niệm"'>
              <TextInput value={c.eyebrow} onChange={(v) => set("eyebrow", v)} maxLength={80} />
            </Field>
            <Field label="Mô tả" name="description" className="sm:col-span-2">
              <TextArea value={c.description} onChange={(v) => set("description", v)} rows={3} maxLength={1000} />
            </Field>
            <Field label="Ảnh bìa *" name="imageUrl" className="sm:col-span-2">
              <ImageField value={c.imageUrl} onChange={(v) => set("imageUrl", v)} folder="collections" name="imageUrl" />
            </Field>
            <Field label="Điểm nhấn (tối đa 4)" name="highlights" className="sm:col-span-2">
              <ListEditor
                items={c.highlights}
                onChange={(v) => set("highlights", v)}
                max={4}
                addLabel="Thêm điểm nhấn"
                create={() => ""}
                render={(h, update, i) => (
                  <Field label="" name={`highlights.${i}`}>
                    <TextInput value={h} onChange={update} maxLength={60} />
                  </Field>
                )}
              />
            </Field>
            <Toggle checked={c.isVisible} onChange={(v) => set("isVisible", v)} label="Hiển thị trên website" />
            <Field label="Đường dẫn" name="slug" hint={`Dùng làm mục neo: /bo-suu-tap#${c.slug || slugify(c.name) || "…"}`}>
              <TextInput value={c.slug} onChange={(v) => set("slug", v.toLowerCase())} maxLength={80} />
            </Field>
          </div>
        </Section>

        <Section title="Sản phẩm trong bộ sưu tập" description="Chọn từ cả 3 nhóm. Sản phẩm đang ẩn sẽ không hiện ra ngoài website.">
          <ProductPicker options={options} value={c.productIds} onChange={(v) => set("productIds", v)} />
        </Section>

        <SaveBar
          onSave={onSave}
          pending={pending}
          dirty={dirty}
          status={status}
          label={c.id ? "Lưu thay đổi" : "Thêm bộ sưu tập"}
          extra={
            c.id && (
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={deleting}
                onClick={() => {
                  if (!confirm(`Xóa bộ sưu tập "${c.name}"?\n(Sản phẩm bên trong KHÔNG bị xóa.)`)) return;
                  start(async () => {
                    await deleteCollectionAction(c.id!);
                    router.push("/admin/bo-suu-tap");
                  });
                }}
              >
                <Trash2 className="size-4" /> Xóa
              </button>
            )
          }
        />
      </div>
    </FormErrorsProvider>
  );
}
