"use client";

import { useState } from "react";
import { Info, MessageCircle, Phone } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { canShowPrice, STOCK_LABELS } from "@/lib/product";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import type { Product } from "@/types/catalog";
import { ZaloButton } from "@/components/zalo/ZaloButton";

type ProductPurchaseProps = {
  product: Pick<Product, "name" | "variants" | "hidePrice" | "stockStatus">;
  /** Nhãn cho nhóm chọn phiên bản, ví dụ "Dung tích" (nước hoa), "Kích cỡ" (hoa) */
  variantLabel: string;
};

/**
 * Khối "mua hàng" ở trang chi tiết: giá theo phiên bản đang chọn + chọn phiên bản
 * + nút "Tư vấn & đặt hàng qua Zalo" nổi bật (Đặc Tả: vị trí nút Zalo số 4).
 * Không có giỏ hàng — lời nhắn Zalo kèm tên sản phẩm và phiên bản đã chọn.
 */
export function ProductPurchase({ product, variantLabel }: ProductPurchaseProps) {
  const variants = [...product.variants].sort((a, b) => a.sortOrder - b.sortOrder);
  const initial = variants.find((v) => v.isDefault) ?? variants[0];
  const [selectedId, setSelectedId] = useState(initial?.id);
  const selected = variants.find((v) => v.id === selectedId) ?? initial;
  const contact = useSiteSettings();
  const pricesOn = canShowPrice(product, contact.showPrices);
  const showPrice = pricesOn && selected;
  const stock = product.stockStatus ?? "in_stock";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 border-y border-charcoal/8 py-5">
        <span className="text-label-uppercase text-secondary uppercase">Giá tham khảo</span>
        <p className="font-serif text-[32px] leading-tight text-bronze-deep" aria-live="polite">
          {showPrice ? formatPrice(selected.price) : "Liên hệ để biết giá"}
        </p>
        {showPrice && variants.length > 1 && (
          <span className="text-body-sm text-on-surface-variant">Giá cho phiên bản {selected.name}</span>
        )}
        {stock !== "in_stock" && (
          <span
            className={`mt-2 w-fit rounded-full px-3 py-1 text-body-sm font-semibold ${
              stock === "out_of_stock" ? "bg-charcoal/8 text-on-surface" : "bg-blush text-bronze-deep"
            }`}
          >
            {STOCK_LABELS[stock]}
            {stock === "out_of_stock" ? " — nhắn Zalo để được báo khi có hàng" : " — nhắn Zalo để đặt trước"}
          </span>
        )}
      </div>

      {variants.length > 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-title-md text-on-surface">
            {variantLabel}: <span className="font-normal tracking-normal text-on-surface-variant normal-case">{selected?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {variants.map((v) => {
              const active = v.id === selected?.id;
              return (
                <label
                  key={v.id}
                  className={`flex min-h-14 min-w-28 cursor-pointer flex-col justify-center rounded-xl border px-4 py-2 transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                    active
                      ? "border-primary bg-blush/60 shadow-sm"
                      : "border-charcoal/15 bg-surface-container-lowest hover:border-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="variant"
                    value={v.id}
                    checked={active}
                    onChange={() => setSelectedId(v.id)}
                    className="sr-only"
                  />
                  <span className={`text-body-md font-semibold ${active ? "text-bronze-deep" : "text-on-surface"}`}>{v.name}</span>
                  {pricesOn && <span className="text-body-sm text-on-surface-variant">{formatPrice(v.price)}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-3">
        <ZaloButton
          context={{ type: "product", productName: product.name, variantName: variants.length > 1 ? selected?.name : undefined }}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-zalo bg-zalo px-6 text-[16px] font-semibold text-white shadow-zalo transition-all hover:bg-zalo-hover hover:shadow-[0_12px_28px_-4px_rgba(0,104,255,0.45)]"
        >
          <MessageCircle className="size-6" aria-hidden />
          Tư vấn &amp; đặt hàng qua Zalo
        </ZaloButton>
        <a
          href={`tel:${contact.hotline.replace(/\s/g, "")}`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-zalo border border-charcoal/15 text-label-button text-on-surface transition-colors hover:border-primary hover:text-primary"
        >
          <Phone className="size-[18px]" aria-hidden />
          Gọi hotline {contact.hotline}
        </a>
        <p className="flex items-start gap-2 text-body-sm text-on-surface-variant">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          Khi bấm nút Zalo, lời nhắn kèm tên sản phẩm{variants.length > 1 ? " và phiên bản đã chọn" : ""} sẽ được sao chép
          sẵn — bạn chỉ cần dán vào ô chat.
        </p>
      </div>
    </div>
  );
}
