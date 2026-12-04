import Image from "next/image";
import { ChevronDown, MessageCircle } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { ZaloButton } from "@/components/zalo/ZaloButton";

/**
 * Hero banner (BRIEF khu vực 1): ảnh biển toàn chiều ngang, parallax nhẹ, tiêu đề thương hiệu,
 * nút CTA đến sản phẩm + nút Zalo. Hero nằm dưới header cố định (trang chủ không chừa pt-header).
 * Parallax chạy bằng CSS (`.hero-parallax` trong globals.css) — không cần JavaScript.
 */
export async function Hero() {
  const { hero } = (await getSiteContent()).home;
  return (
    <section aria-label="Giới thiệu" className="relative isolate flex min-h-[88svh] w-full items-center overflow-hidden lg:min-h-[92vh]">
      <div className="hero-parallax absolute inset-0 -z-20 scale-[1.06]">
        <Image
          src={hero.image}
          alt={hero.imageAlt}
          fill
          preload
          sizes="100vw"
          className="animate-[hero-zoom_18s_ease-out_both] object-cover object-[70%_center] lg:object-center"
        />
      </div>
      {/* Lớp phủ để chữ luôn dễ đọc, ảnh vẫn trong trẻo ở phía phải */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-canvas/75 via-canvas/55 to-canvas/20 md:bg-gradient-to-r md:from-canvas/75 md:via-canvas/35 md:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-24bg-gradient-to-t from-canvas to-transparent" />

      <div className="mx-auto w-full max-w-site px-margin-mobile pt-[calc(var(--spacing-header)+2.5rem)] pb-24 lg:px-12 lg:pb-28">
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
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-on-surface-variant transition-colors hover:text-primary md:flex"
      >
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase">Khám phá</span>
        <ChevronDown className="size-5 animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
