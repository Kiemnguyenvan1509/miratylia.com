"use client";

import { ASSURANCE_ICONS, type Assurance, type ContactSettings, type OrderStep, type Policy } from "@/lib/content/schema";
import { Field, FormErrorsProvider, ListEditor, SaveBar, Section, Select, TextArea, TextInput, Toggle, makeBinder, useSaver } from "@/components/admin/form";
import { saveSettingsAction } from "../actions";

export type SettingsValue = {
  contact: ContactSettings;
  show_prices: boolean;
  policies: Policy[];
  order_steps: OrderStep[];
  product_assurances: Assurance[];
};

const ICON_LABELS: Record<(typeof ASSURANCE_ICONS)[number], string> = { message: "Tin nhắn", store: "Cửa hàng", camera: "Máy ảnh", gift: "Hộp quà" };

export function SettingsForm({ initial }: { initial: SettingsValue }) {
  const { value, setValue, errors, status, pending, dirty, save } = useSaver(initial);
  const { bind, name } = makeBinder(value, setValue, "");

  const T = ({ label, path, multiline, hint, max = 300, placeholder }: { label: string; path: string; multiline?: boolean; hint?: string; max?: number; placeholder?: string }) => (
    <Field label={label} name={name(path)} hint={hint}>
      {multiline ? <TextArea {...bind(path)} rows={4} maxLength={max} /> : <TextInput {...bind(path)} maxLength={max} placeholder={placeholder} />}
    </Field>
  );

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <section id="gia" className="scroll-mt-20">
          <Toggle
            checked={value.show_prices}
            onChange={bind<boolean>("show_prices").onChange}
            label="Hiển thị giá trên toàn website"
            description="Tắt: mọi giá và bộ lọc giá bị ẩn, khách thấy “Liên hệ để biết giá”. Từng sản phẩm còn có thể ẩn giá riêng trong trang sửa sản phẩm."
          />
        </section>

        <Section title="Zalo OA" description="Kênh tư vấn chính — mọi nút Zalo trên website mở link này.">
          {T({ label: "Link Zalo OA", path: "contact.zaloOaUrl", placeholder: "https://zalo.me/1234567890", hint: "Zalo OA → Quản lý → Thông tin OA → Link. Có dạng https://zalo.me/<mã OA>." })}
          {T({ label: "Mẫu lời nhắn khi khách bấm Zalo ở sản phẩm", path: "contact.zaloMessageTemplate", hint: "{product} được thay bằng tên sản phẩm + phiên bản. Lời nhắn được sao chép để khách dán vào ô chat." })}
        </Section>

        <Section title="Cửa hàng & hotline">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {T({ label: "Hotline", path: "contact.hotline", max: 30, placeholder: "0900 000 000" })}
            {T({ label: "Giờ mở cửa", path: "contact.openingHours", max: 120 })}
          </div>
          {T({ label: "Địa chỉ", path: "contact.address" })}
          {T({ label: "Link Google Maps (nút Chỉ đường)", path: "contact.mapUrl", max: 2000, hint: "Google Maps → tìm cửa hàng → Chia sẻ → Sao chép đường liên kết." })}
          {T({ label: "Link nhúng bản đồ (trang Liên hệ)", path: "contact.mapEmbedUrl", max: 2000, hint: "Google Maps → Chia sẻ → Nhúng bản đồ → copy phần trong src=\"...\". Để trống nếu chưa có." })}
        </Section>

        <Section title="Mạng xã hội" description="Để trống link nào thì biểu tượng đó không hiện.">
          {value.contact.socials.map((s, i) => (
            <Field key={s.name} label={s.name} name={name(`contact.socials.${i}.url`)}>
              <TextInput {...bind(`contact.socials.${i}.url`)} placeholder={`https://${s.name.toLowerCase()}.com/...`} maxLength={2000} />
            </Field>
          ))}
        </Section>

        <Section title="Chính sách (footer + trang sản phẩm)">
          <ListEditor
            items={value.policies}
            onChange={bind<Policy[]>("policies").onChange}
            max={6}
            addLabel="Thêm chính sách"
            create={() => ({ title: "", content: "" })}
            render={(_, __, i) => (
              <div className="flex flex-col gap-3">
                {T({ label: "Tên chính sách", path: `policies.${i}.title`, max: 120 })}
                {T({ label: "Nội dung", path: `policies.${i}.content`, multiline: true, max: 2000 })}
              </div>
            )}
          />
        </Section>

        <Section title="Các bước đặt hàng (trang Liên hệ)">
          <ListEditor
            items={value.order_steps}
            onChange={bind<OrderStep[]>("order_steps").onChange}
            min={1}
            max={6}
            addLabel="Thêm bước"
            itemLabel={(i) => `Bước ${i + 1}`}
            create={() => ({ title: "", text: "" })}
            render={(_, __, i) => (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr]">
                {T({ label: "Tiêu đề", path: `order_steps.${i}.title`, max: 80 })}
                {T({ label: "Mô tả", path: `order_steps.${i}.text`, max: 300 })}
              </div>
            )}
          />
        </Section>

        <Section title="Cam kết dưới ảnh sản phẩm (tối đa 4)" description="4 ô nhỏ ở trang chi tiết sản phẩm.">
          <ListEditor
            items={value.product_assurances}
            onChange={bind<Assurance[]>("product_assurances").onChange}
            max={4}
            addLabel="Thêm cam kết"
            create={() => ({ icon: "message" as const, title: "", text: "" })}
            render={(_, __, i) => (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Biểu tượng" name={name(`product_assurances.${i}.icon`)}>
                  <Select {...bind<(typeof ASSURANCE_ICONS)[number]>(`product_assurances.${i}.icon`)} options={ASSURANCE_ICONS.map((v) => ({ value: v, label: ICON_LABELS[v] }))} />
                </Field>
                {T({ label: "Tiêu đề", path: `product_assurances.${i}.title`, max: 40 })}
                {T({ label: "Mô tả", path: `product_assurances.${i}.text`, max: 60 })}
              </div>
            )}
          />
        </Section>

        <SaveBar onSave={() => save((v) => saveSettingsAction(v))} pending={pending} dirty={dirty} status={status} />
      </div>
    </FormErrorsProvider>
  );
}
