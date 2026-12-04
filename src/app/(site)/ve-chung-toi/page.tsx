import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Hand, Leaf, MapPin, MessageCircle, Waves } from "lucide-react";
import { site } from "@/config/site";
import { getSiteContent } from "@/lib/content";
import { BRAND_OG_IMAGE, firstDescription, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Reveal } from "@/components/motion/Reveal";
import { ZaloButton } from "@/components/zalo/ZaloButton";
import { ZaloCtaBand } from "@/components/home/ZaloCtaBand";

export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getSiteContent();
  return pageMetadata({
    title: "Về chúng tôi",
    description: firstDescription(about.hero.text, about.story.paragraphs[0]),
    path: "/ve-chung-toi",
    image: about.hero.image ? { url: about.hero.image, alt: about.hero.imageAlt || "Cửa hàng Mira Tylia" } : BRAND_OG_IMAGE,
  });
}

const icons = { leaf: Leaf, hand: Hand, waves: Waves, message: MessageCircle };

/** Trang Về chúng tôi (Đặc Tả: câu chuyện, hình ảnh, giá trị thương hiệu). */
export default async function AboutPage() {
  const { about, settings: contact } = await getSiteContent();
  return (
    <>
      {/* Hero: điện thoại/tablet → ảnh khung cố định ở trên, chữ trên nền tối bên dưới (nội dung dài không làm ảnh
          bị phóng to/cắt cụt); máy tính (lg) → ảnh tràn viền phía sau chữ. */}
      <section className="relative isolate flex flex-col overflow-hidden bg-charcoal pt-header lg:min-h-[72svh] lg:justify-end lg:bg-transparent">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-20 lg:aspect-auto">
          <Image src={about.hero.image} alt={about.hero.imageAlt} fill loading="eager" fetchPriority="high" sizes="100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-transparent lg:hidden" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-charcoal/80 via-charcoal/35 to-charcoal/10 lg:block" />
        <Container className="relative -mt-10 flex flex-col gap-5 pb-14 text-white lg:mt-0 lg:pt-10 lg:pb-20">
          <Breadcrumb
            className="[&_a]:text-white/80 [&_a:hover]:text-white [&_span]:text-white [&_svg]:text-white/60"
            items={[{ label: "Trang chủ", href: "/" }, { label: "Về chúng tôi" }]}
          />
          <span className="text-label-uppercase text-[#f3dcc6] uppercase">{about.hero.eyebrow}</span>
          <h1 className="max-w-3xl text-display-hero-mobile text-balance text-white lg:text-display-hero">{about.hero.title}</h1>
          <p className="max-w-2xl text-body-lg text-white/90">{about.hero.text}</p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <ZaloButton className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-zalo bg-zalo px-6 text-label-button text-white shadow-zalo hover:bg-zalo-hover">
              <MessageCircle className="size-5" aria-hidden />
              Trò chuyện qua Zalo
            </ZaloButton>
            <a
              href="#cau-chuyen"
              className="inline-flex min-h-12 items-center justify-center rounded-zalo bg-white/15 px-6 text-label-button text-white backdrop-blur-md transition-colors hover:bg-white/25"
            >
              Đọc câu chuyện
            </a>
          </div>
        </Container>
      </section>

      {/* Câu chuyện */}
      <section id="cau-chuyen" aria-labelledby="cau-chuyen-title" className="py-16 lg:py-24">
        <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="flex flex-col gap-5 lg:col-span-6">
            <span className="text-label-uppercase text-primary uppercase">{about.story.eyebrow}</span>
            <h2 id="cau-chuyen-title" className="text-headline-lg-mobile lg:text-headline-lg">
              {about.story.title}
            </h2>
            {about.story.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} className="text-body-lg text-on-surface-variant">
                {p}
              </p>
            ))}
            <blockquote className="border-l-2 border-bronze-light pl-5 font-serif text-[20px] leading-relaxed text-bronze-deep italic">
              “{about.story.quote}”
            </blockquote>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6 lg:gap-6">
            {about.story.images.map((img, i) => (
              <Reveal key={img.src} delay={i * 120} className={i === 1 ? "pt-10 lg:pt-16" : ""}>
                <figure className="flex flex-col gap-3">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-soft">
                    <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 300px, 45vw" className="object-cover" />
                  </div>
                  <figcaption className="text-label-uppercase text-secondary uppercase">{img.label}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Giá trị */}
      <section aria-labelledby="gia-tri-title" className="bg-sand/50 py-16 lg:py-24">
        <Container className="flex flex-col gap-10">
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <span className="text-label-uppercase text-primary uppercase">Giá trị cốt lõi</span>
            <h2 id="gia-tri-title" className="text-headline-lg-mobile lg:text-headline-lg">
              Điều {site.name} trân trọng
            </h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, i) => {
              const Icon = icons[v.icon];
              return (
                <li key={v.title}>
                  <Reveal delay={i * 100} className="h-full">
                    <div className="flex h-full flex-col gap-4 rounded-2xl bg-surface-container-lowest p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                      <span className="flex size-12 items-center justify-center rounded-full bg-blush text-primary">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <h3 className="text-headline-sm">{v.title}</h3>
                      <p className="text-body-sm text-on-surface-variant">{v.text}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Cửa hàng */}
      <section aria-labelledby="cua-hang-title" className="py-16 lg:py-24">
        <Container className="flex flex-col gap-10">
          <Reveal className="flex max-w-2xl flex-col gap-3">
            <span className="text-label-uppercase text-primary uppercase">Ghé thăm cửa hàng</span>
            <h2 id="cua-hang-title" className="text-headline-lg-mobile lg:text-headline-lg">
              Trải nghiệm trực tiếp tại cửa hàng
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              Ghé cửa hàng để thử mùi hương, xem hoa thật và được tư vấn tận nơi.
            </p>
          </Reveal>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {about.gallery.map((g, i) => (
              <li key={g.src}>
                <Reveal delay={i * 100}>
                  <figure className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-soft sm:aspect-[3/4]">
                    <Image src={g.src} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/75 to-transparent p-5 font-serif text-headline-sm text-white">
                      {g.label}
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal>
            <div className="flex flex-col gap-5 rounded-2xl bg-surface-container-lowest p-6 shadow-soft lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-2">
                <h3 className="text-headline-sm">Cửa hàng {site.name}</h3>
                <p className="flex items-start gap-2 text-body-md text-on-surface-variant">
                  <MapPin className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden />
                  {contact.address}
                </p>
                <p className="flex items-center gap-2 text-body-md text-on-surface-variant">
                  <Clock className="size-[18px] text-primary" aria-hidden />
                  {contact.openingHours}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/lien-he"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-zalo border border-charcoal/15 px-5 text-label-button hover:border-primary hover:text-primary"
                >
                  Xem bản đồ
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
                <ZaloButton className="inline-flex min-h-12 items-center justify-center gap-2 rounded-zalo bg-zalo px-5 text-label-button text-white hover:bg-zalo-hover">
                  <MessageCircle className="size-[18px]" aria-hidden />
                  Hẹn giờ ghé qua Zalo
                </ZaloButton>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <ZaloCtaBand />
    </>
  );
}
