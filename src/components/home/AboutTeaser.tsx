import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, Sparkles } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";

const icons = { leaf: Leaf, sparkles: Sparkles, heart: HeartHandshake };

/** Giới thiệu ngắn thương hiệu (bản Stitch, section 6) → dẫn sang trang Về chúng tôi. */
export async function AboutTeaser() {
  const content = (await getSiteContent()).home.aboutTeaser;
  return (
    <section aria-labelledby="ve-chung-toi-title" className="cv-auto bg-sand/50 py-20 lg:py-24">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-soft sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src={content.image}
              alt={content.imageAlt}
              fill
              sizes="(min-width: 1024px) 620px, 100vw"
              className="object-cover"
            />
          </div>
          <figure className="absolute right-4 -bottom-8 left-4 rounded-2xl bg-surface-container-lowest/95 p-5 shadow-lift backdrop-blur-md sm:right-auto sm:-bottom-10 sm:left-8 sm:max-w-sm lg:-right-10 lg:left-auto">
            <blockquote className="font-serif text-[19px] leading-relaxed text-on-surface italic">
              “{content.quote}”
            </blockquote>
            <figcaption className="mt-2 text-label-uppercase text-primary uppercase">— {site.name}</figcaption>
          </figure>
        </Reveal>

        <div className="flex flex-col gap-8 pt-6 lg:col-span-6 lg:pt-0">
          <Reveal className="flex flex-col gap-4">
            <span className="text-label-uppercase text-primary uppercase">{content.eyebrow}</span>
            <h2 id="ve-chung-toi-title" className="text-headline-lg-mobile lg:text-headline-lg">
              {content.title}
            </h2>
            <p className="text-body-lg text-on-surface-variant">{content.description}</p>
          </Reveal>

          <ul className="flex flex-col gap-5">
            {content.values.map((v, i) => {
              const Icon = icons[v.icon];
              return (
                <li key={v.title}>
                  <Reveal delay={i * 100} className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blush text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-headline-sm">{v.title}</h3>
                      <p className="text-body-sm text-on-surface-variant">{v.text}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>

          <Link
            href="/ve-chung-toi"
            className="group inline-flex min-h-11 w-fit items-center gap-2 border-b border-primary/40 text-label-button text-primary transition-colors hover:border-primary"
          >
            Tìm hiểu thêm về {site.name}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  );
}
