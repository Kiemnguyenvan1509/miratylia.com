import Image from "next/image";
import { MessageCircle, Phone } from "lucide-react";
import { categories, type CategorySlug } from "@/config/site";
import { getPublicSettings } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ZaloButton } from "@/components/zalo/ZaloButton";

type ConsultBannerProps = {
  category: CategorySlug;
  title: string;
  text: string;
  zaloLabel: string;
  image: string;
};

/** Dải tư vấn cuối trang danh mục (bản Stitch: "Tư vấn mùi hương cá nhân hóa"). */
export async function ConsultBanner({ category, title, text, zaloLabel, image }: ConsultBannerProps) {
  const contact = await getPublicSettings();
  const theme = categories[category];
  return (
    <section aria-labelledby={`tu-van-${category}`} className="cv-auto py-16 lg:py-20">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-12 lg:py-16">
            <Image src={image} alt="" fill sizes="(min-width: 1360px) 1264px, 100vw" className="-z-20 object-cover" />
            <div aria-hidden className="absolute inset-0 -z-10" style={{ background: theme.overlay }} />
            <div aria-hidden className="absolute inset-0 -z-10 bg-black/25" />
            <div className="flex max-w-2xl flex-col gap-4">
              <span className="text-label-uppercase text-white/85 uppercase">Tư vấn 1:1 qua Zalo</span>
              <h2 id={`tu-van-${category}`} className="text-headline-lg-mobile text-white lg:text-headline-lg">
                {title}
              </h2>
              <p className="text-body-lg text-white/90">{text}</p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <ZaloButton
                  context={{ type: "category", categoryName: theme.name }}
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-zalo bg-zalo px-6 text-label-button text-white shadow-zalo transition-colors hover:bg-zalo-hover"
                >
                  <MessageCircle className="size-5" aria-hidden />
                  {zaloLabel}
                </ZaloButton>
                <a
                  href={`tel:${contact.hotline.replace(/\s/g, "")}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-zalo bg-white/15 px-5 text-label-button text-white backdrop-blur-md transition-colors hover:bg-white/25"
                >
                  <Phone className="size-[18px]" aria-hidden />
                  Hotline {contact.hotline}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
