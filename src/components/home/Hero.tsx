import Image from "next/image";
import { ChevronDown, MessageCircle } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { ZaloButton } from "@/components/zalo/ZaloButton";

/**
 * Hero banner (BRIEF khu vực 1): ảnh biển toàn chiều ngang, parallax nhẹ, tiêu đề thương hiệu,
 * nút CTA đến sản phẩm + nút Zalo. Máy tính: hero nằm dưới header cố định; điện thoại/tablet: ảnh bắt đầu ngay dưới header (pt-header).
 * Parallax chạy bằng CSS (`.hero-parallax` trong globals.css) — không cần JavaScript.
 */
export async function Hero() {
  const { hero } = (await getSiteContent()).home;
  return (
    // Điện thoại/tablet: ảnh ở khung riêng phía trên (dưới header cố định), chữ trên nền sáng bên dưới — nội dung
    // dài không làm ảnh ngang bị phóng to/cắt cụt. Máy tính (lg): ảnh tràn viền phía sau chữ + parallax.
    <section aria-label="Giới thiệu" className="relative isolate flex w-full flex-col overflow-hidden bg-canvas pt-header lg:min-h-[92vh] lg:flex-row lg:items-center lg:bg-transparent lg:pt-0">
      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-20 lg:aspect-auto">
        <div className="hero-parallax absolute inset-0 lg:scale-[1.06]">
          <Image
            src={hero.image}
            alt={hero.imageAlt}
            fill
            preload
            sizes="100vw"
            className="animate-[hero-zoom_18s_ease-out_both] object-cover object-[70%_center] lg:object-center"
          />
        </div>
        {/* Điện thoại: mép dưới ảnh mờ dần vào nền */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-canvas to-transparent lg:hidden" />
      </div>
      {/* Máy tính: lớp phủ để chữ luôn dễ đọc, ảnh vẫn trong trẻo ở phía phải */}
      <div aria-hidden className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-canvas/75 via-canvas/35 to-transparent lg:block" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-24 bg-gradient-to-t from-canvas to-transparent lg:block" />

      <div className="relative mx-auto -mt-6 w-full max-w-site px-margin-mobile pb-16 lg:mt-0 lg:px-12 lg:pt-[calc(var(--spacing-header)+2.5rem)] lg:pb-28">
        <div className="flex max-w-2xl animate-[hero-in_1s_cubic-bezier(0.16,1,0.3,1)_both] flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2.5 rounded-full bg-surface-container-lowest/90 px-4 py-1.5 shadow-sm backdrop-blur-md">
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            <span className="text-label-uppercase text-secondary uppercase">{hero.badge}</span>
          </span>

          <h1 className="text-display-hero-mobile text-balance text-on-surface sm:text-[46px] sm:leading-[56px] lg:text-display-hero">
            {hero.titleLine1}
            <br />
            <span className="mt-2 block text-headline-lg-mobile text-primary italic lg:text-headline-lg">{hero.titleLine2}</span>
          </h1>

          <p className="max-w-xl text-body-lg text-on-surface-variant">{hero.description}</p>

          <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href={hero.primaryCta.href}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-charcoal px-8 text-label-button tracking-wider text-canvas uppercase shadow-md transition-all duration-300 hover:bg-primary"
            >
              {hero.primaryCta.label}
            </a>
            <ZaloButton className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-zalo bg-zalo px-7 text-label-button text-white shadow-[0_10px_24px_rgba(0,104,255,0.35)] transition-all duration-300 hover:bg-zalo-hover hover:shadow-[0_14px_30px_rgba(0,104,255,0.45)]">
              <MessageCircle className="size-5" aria-hidden />
              Tư vấn qua Zalo
            </ZaloButton>
          </div>

          <dl className="grid w-full max-w-lg grid-cols-3 gap-4 pt-6 sm:gap-6">
            {hero.highlights.map((h) => (
              <div key={h.title} className="flex flex-col gap-1">
                <dt className="font-serif text-[17px] leading-snug text-primary sm:text-headline-sm">{h.title}</dt>
                <dd className="text-body-sm text-secondary">{h.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <a
        href="#nuoc-hoa"
        aria-label="Cuộn xuống xem sản phẩm"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-on-surface-variant transition-colors hover:text-primary lg:flex"
      >
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase">Khám phá</span>
        <ChevronDown className="size-5 animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
