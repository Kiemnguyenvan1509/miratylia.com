import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/config/site";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ZaloButton } from "@/components/zalo/ZaloButton";

const intro = "Tư vấn 1:1 về nước hoa, hoa tươi và hoa sáp — nhắn Zalo, gọi hotline hoặc ghé trực tiếp cửa hàng.";

export const metadata: Metadata = pageMetadata({ title: "Liên hệ", description: intro, path: "/lien-he" });

/** Trang Liên hệ (Đặc Tả: Zalo, hotline, địa chỉ, bản đồ). Không có form liên hệ (quyết định giai đoạn 2). */
export default async function ContactPage() {
  const { settings: contact, orderSteps } = await getSiteContent();
  const tel = contact.hotline.replace(/\s/g, "");

  return (
    <>
      <PageHeader eyebrow="Tư vấn & cửa hàng" title={`Kết nối với ${site.name}`} crumb="Liên hệ" intro={intro} />

      <section aria-label="Kênh liên hệ" className="pb-14 lg:pb-20">
        <Container className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {/* Zalo — kênh chính */}
          <Reveal className="h-full">
            <div className="flex h-full flex-col gap-4 rounded-2xl bg-zalo p-7 text-white shadow-zalo">
              <span className="w-fit rounded-full bg-[#0050c8] px-3 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase">
                Kênh tư vấn chính
              </span>
              <h2 className="text-headline-md text-white">Zalo Official Account</h2>
              <p className="text-body-md text-white">
                Tư vấn chọn mùi hương, mẫu hoa, báo giá và xác nhận đơn hàng — nhanh và tiện nhất.
              </p>
              <ZaloButton className="mt-auto inline-flex min-h-12 w-fit items-center gap-2.5 rounded-zalo bg-white px-6 text-label-button font-semibold text-zalo transition-colors hover:bg-white/90">
                <MessageCircle className="size-5" aria-hidden />
                Nhắn tin Zalo ngay
              </ZaloButton>
            </div>
          </Reveal>
          {/* Hotline */}
          <Reveal delay={100} className="h-full">
            <div className="flex h-full flex-col gap-4 rounded-2xl bg-surface-container-lowest p-7 shadow-soft">
              <span className="flex size-12 items-center justify-center rounded-full bg-blush text-primary">
                <Phone className="size-5" aria-hidden />
              </span>
              <h2 className="text-headline-md">Hotline</h2>
              <p className="flex items-center gap-2 text-body-md text-on-surface-variant">
                <Clock className="size-[18px] text-primary" aria-hidden />
                {contact.openingHours}
              </p>
              <a
                href={`tel:${tel}`}
                className="mt-auto inline-flex min-h-12 w-fit items-center gap-2.5 rounded-zalo bg-charcoal px-6 text-label-button text-canvas transition-colors hover:bg-primary"
              >
                <Phone className="size-[18px]" aria-hidden />
                Gọi {contact.hotline}
              </a>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Cửa hàng + bản đồ */}
      <section aria-labelledby="cua-hang-title" className="bg-sand/40 py-14 lg:py-20">
        <Container className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col gap-5 lg:col-span-5">
            <span className="text-label-uppercase text-primary uppercase">Cửa hàng</span>
            <h2 id="cua-hang-title" className="text-headline-lg-mobile lg:text-headline-lg">
              Ghé thăm {site.name}
            </h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-label-uppercase text-secondary uppercase">Địa chỉ</p>
                  <p className="text-body-lg text-on-surface">{contact.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-label-uppercase text-secondary uppercase">Giờ mở cửa</p>
                  <p className="text-body-lg text-on-surface">{contact.openingHours}</p>
                </div>
              </div>
            </div>
            <a
              href={contact.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-fit items-center gap-2 rounded-zalo border border-charcoal/15 bg-surface-container-lowest px-5 text-label-button transition-colors hover:border-primary hover:text-primary"
            >
              Mở Google Maps
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-container shadow-soft sm:aspect-[16/10]">
              {contact.mapEmbedUrl ? (
                <iframe
                  src={contact.mapEmbedUrl}
                  title={`Bản đồ đường đến cửa hàng ${site.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 size-full border-0"
                  allowFullScreen
                />
              ) : (
                <>
                  <Image src="/mock/cua-hang.jpg" alt="" fill sizes="(min-width: 1024px) 720px, 100vw" className="object-cover opacity-40 blur-[2px]" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <MapPin className="size-8 text-primary" aria-hidden />
                    <p className="font-serif text-headline-sm text-on-surface">Bản đồ sẽ hiển thị tại đây</p>
                    <p className="max-w-sm text-body-sm text-on-surface-variant">
                      Khi có địa chỉ cửa hàng, admin dán link nhúng Google Maps trong phần Cài đặt.
                    </p>
                  </div>
                </>
              )}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Hướng dẫn đặt hàng qua Zalo */}
      <section aria-labelledby="huong-dan-title" className="py-14 lg:py-20">
        <Container className="flex flex-col gap-10">
          <Reveal className="flex max-w-2xl flex-col gap-3">
            <span className="text-label-uppercase text-primary uppercase">Hướng dẫn</span>
            <h2 id="huong-dan-title" className="text-headline-lg-mobile lg:text-headline-lg">
              Đặt hàng qua Zalo trong 4 bước
            </h2>
          </Reveal>
          <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {orderSteps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 100} className="h-full">
                  <div className="flex h-full flex-col gap-3 rounded-2xl bg-surface-container-lowest p-6 shadow-soft">
                    <span className="font-serif text-[40px] leading-none text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="text-headline-sm">{s.title}</h3>
                    <p className="text-body-sm text-on-surface-variant">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
