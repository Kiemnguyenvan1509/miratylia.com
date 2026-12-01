"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { categories, type CategorySlug } from "@/config/site";
import {
  ATTRIBUTE_FIELDS, MAX_PRODUCT_IMAGES, VARIANT_HINT, slugify, type ProductInput,
} from "@/lib/admin/product-schema";
import { STOCK_LABELS } from "@/lib/product";
import {
  Field, FormErrorsProvider, ListEditor, PriceInput, SaveBar, Section, Select, TextArea, TextInput, Toggle, useSaver,
} from "@/components/admin/form";
import { ProductImages } from "@/components/admin/images";
import { saveProductAction, trashProductAction } from "../actions";

/** Giá trong form có thể đang trống (null) khi chủ shop đang gõ. */
type FormVariant = { name: string; price: number | null; isDefault: boolean };
type FormValue = Omit<ProductInput, "variants"> & { variants: FormVariant[] };

const CATEGORY_OPTIONS = (Object.keys(categories) as CategorySlug[]).map((s) => ({ value: s, label: categories[s].name }));
const STOCK_OPTIONS = (Object.keys(STOCK_LABELS) as (keyof typeof STOCK_LABELS)[]).map((s) => ({ value: s, label: STOCK_LABELS[s] }));

export function emptyProduct(category: CategorySlug = "nuoc-hoa"): FormValue {
  return {
    category, name: "", slug: "", brand: "", shortDescription: "", description: "", attributes: {},
    variants: [{ name: "", price: null, isDefault: true }], images: [],
    isFeatured: false, isVisible: true, hidePrice: false, stockStatus: "in_stock",
  };
}

export function ProductForm({ initial, savedSlug }: { initial: FormValue; savedSlug?: string }) {
  const router = useRouter();
  const [trashing, startTrash] = useTransition();
  const { value: p, setValue, errors, status, pending, dirty, save, reset } = useSaver<FormValue>(initial);
  const set = <K extends keyof FormValue>(key: K, v: FormValue[K]) => setValue((prev) => ({ ...prev, [key]: v }));
  const isNew = !p.id;

  async function onSave() {
    const res = await save((v) =>
      saveProductAction({ ...v, variants: v.variants.map((x) => ({ ...x, price: x.price ?? Number.NaN })) }),
    );
    if (res.ok && res.data) {
      reset({ ...p, id: res.data.id, slug: res.data.slug });
      if (isNew) router.replace(`/admin/san-pham/${res.data.id}?moi=1`);
      else router.refresh();
    }
  }

  function onTrash() {
    if (!p.id || !confirm(`Chuyển "${p.name}" vào thùng rác?\nCó thể khôi phục trong 30 ngày.`)) return;
    startTrash(async () => {
      const res = await trashProductAction(p.id!);
      if (res.ok) router.push("/admin/san-pham");
    });
  }

  const attrFields = ATTRIBUTE_FIELDS[p.category];

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <Section title="Ảnh sản phẩm" description={`Tối đa ${MAX_PRODUCT_IMAGES} ảnh. Ảnh đầu tiên hiện trên thẻ sản phẩm.`}>
          <ProductImages images={p.images} onChange={(v) => set("images", v)} max={MAX_PRODUCT_IMAGES} altFallback={p.name} />
        </Section>

        <Section title="Thông tin cơ bản">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Tên sản phẩm *" name="name" className="sm:col-span-2">
              <TextInput value={p.name} onChange={(v) => set("name", v)} maxLength={160} placeholder="Ví dụ: Bó hoa hồng Ecuador" />
            </Field>
            <Field label="Danh mục *" name="category" hint="Đổi danh mục thì các thuộc tính riêng bên dưới cũng đổi theo.">
              <Select
                value={p.category}
                onChange={(v) => setValue((prev) => ({ ...prev, category: v, attributes: {} }))}
                options={CATEGORY_OPTIONS}
              />
            </Field>
            <Field label="Thương hiệu" name="brand" hint="Bỏ trống nếu không có (hoa tươi, hoa sáp).">
              <TextInput value={p.brand} onChange={(v) => set("brand", v)} maxLength={120} />
            </Field>
            <Field label="Mô tả ngắn" name="shortDescription" hint="1–2 câu, hiện trên thẻ sản phẩm." className="sm:col-span-2">
              <TextArea value={p.shortDescription} onChange={(v) => set("shortDescription", v)} rows={2} maxLength={300} />
            </Field>
            <Field label="Mô tả chi tiết" name="description" hint="Hiện ở trang chi tiết sản phẩm." className="sm:col-span-2">
              <TextArea value={p.description} onChange={(v) => set("description", v)} rows={6} maxLength={5000} />
            </Field>
          </div>
        </Section>

        <Section title="Thuộc tính" description={`Thông tin riêng của nhóm ${categories[p.category].name.toLowerCase()}.`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {attrFields.map((f) => (
              <Field key={f.key} label={f.label} name={`attributes.${f.key}`}>
                {f.options ? (
                  <Select
                    value={p.attributes[f.key] ?? ""}
                    onChange={(v) => set("attributes", { ...p.attributes, [f.key]: v })}
                    options={[{ value: "", label: "— Chưa chọn —" }, ...f.options.map((o) => ({ value: o, label: o }))]}
                  />
                ) : (
                  <>
                    <TextInput
                      value={p.attributes[f.key] ?? ""}
                      onChange={(v) => set("attributes", { ...p.attributes, [f.key]: v })}
                      list={`goi-y-${f.key}`}
                      maxLength={80}
                    />
                    <datalist id={`goi-y-${f.key}`}>{f.suggestions?.map((s) => <option key={s} value={s} />)}</datalist>
                  </>
                )}
              </Field>
            ))}
          </div>
        </Section>

        <Section title="Phiên bản & giá" description={`Mỗi phiên bản một giá. ${VARIANT_HINT[p.category]}. Thẻ sản phẩm hiện giá thấp nhất ("Từ …").`}>
          <Field label="" name="variants">
            <ListEditor
              items={p.variants}
              onChange={(v) => set("variants", v)}
              min={1}
              max={10}
              addLabel="Thêm phiên bản"
              itemLabel={(i) => `Phiên bản ${i + 1}`}
              create={() => ({ name: "", price: null, isDefault: false })}
              render={(v, update, i) => (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <Field label="Tên phiên bản" name={`variants.${i}.name`}>
                    <TextInput value={v.name} onChange={(name) => update({ ...v, name })} maxLength={60} placeholder={VARIANT_HINT[p.category].replace("Ví dụ: ", "").split(",")[0]} />
                  </Field>
                  <Field label="Giá" name={`variants.${i}.price`}>
                    <PriceInput value={v.price} onChange={(price) => update({ ...v, price })} />
                  </Field>
                  <label className="flex min-h-11 items-center gap-2 text-[15px]">
                    <input
                      type="radio"
                      name="default-variant"
                      className="size-5 accent-[var(--color-bronze)]"
                      checked={v.isDefault}
                      onChange={() => set("variants", p.variants.map((x, j) => ({ ...x, isDefault: j === i })))}
                    />
                    Mặc định
                  </label>
                </div>
              )}
            />
          </Field>
        </Section>

        <Section title="Hiển thị & bán hàng">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Toggle checked={p.isVisible} onChange={(v) => set("isVisible", v)} label="Hiển thị trên website" description="Tắt để ẩn tạm (khách không thấy, không mất dữ liệu)." />
            <Toggle checked={p.isFeatured} onChange={(v) => set("isFeatured", v)} label="Sản phẩm nổi bật" description="Ưu tiên ở đầu trang danh mục và mục gợi ý." />
            <Toggle checked={p.hidePrice} onChange={(v) => set("hidePrice", v)} label="Ẩn giá sản phẩm này" description='Hiện "Liên hệ để biết giá" (vd hoa thiết kế theo yêu cầu).' />
            <Field label="Trạng thái bán hàng" name="stockStatus" hint="Hết hàng / đặt trước vẫn hiện để khách nhắn Zalo.">
              <Select value={p.stockStatus} onChange={(v) => set("stockStatus", v)} options={STOCK_OPTIONS} />
            </Field>
          </div>
          <Field label="Đường dẫn (slug)" name="slug" hint={`Để trống để tự tạo từ tên: /san-pham/${p.slug || slugify(p.name) || "…"}. Đổi đường dẫn sẽ làm link cũ không còn vào được.`}>
            <TextInput value={p.slug} onChange={(v) => set("slug", v.toLowerCase())} maxLength={80} />
          </Field>
        </Section>

        <SaveBar
          onSave={onSave}
          pending={pending}
          dirty={dirty}
          status={status}
          label={isNew ? "Thêm sản phẩm" : "Lưu thay đổi"}
          extra={
            !isNew && (
              <>
                {savedSlug && p.isVisible && (
                  <a href={`/san-pham/${savedSlug}`} target="_blank" rel="noopener" className="admin-btn admin-btn-ghost">
                    <ExternalLink className="size-4" /> Xem
                  </a>
                )}
                <button type="button" className="admin-btn admin-btn-danger" onClick={onTrash} disabled={trashing}>
                  <Trash2 className="size-4" /> Xóa
                </button>
              </>
            )
          }
        />
      </div>
    </FormErrorsProvider>
  );
}
