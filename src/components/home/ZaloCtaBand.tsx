import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ZaloButton } from "@/components/zalo/ZaloButton";

/** Dải kêu gọi tư vấn Zalo cuối trang (bản Stitch, section 7) — tông đồng thương hiệu. */
export async function ZaloCtaBand() {
  const { home, settings: contact } = await getSiteContent();
  const content = home.zaloCta;
  return (
    <section
      aria-labelledby="tu-van-title"
      className="cv-auto relative overflow-hidden bg-gradient-to-br from-bronze-deep via-[#74482a] to-bronze py-20 text-white"
    >
      {/* Sóng nước mờ */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-10"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,192L80,197C160,203,320,213,480,202C640,192,800,160,960,160C1120,160,1280,192,1360,208L1440,224L1440,320L0,320Z"
        />
      </svg>
      <Container className="relative flex flex-col items-center gap-7 text-center">
        <Reveal className="flex flex-col items-center gap-5">
          <span className="rounded-full bg-white/10 px-4 py-1 text-label-uppercase text-white/90 uppercase backdrop-blur-sm">
            {content.badge}
          </span>
          <h2 id="tu-van-title" className="max-w-3xl text-headline-lg-mobile text-white lg:text-headline-lg">
            {content.titleLine1}
            <br />
            <span className="italic text-[#f3dcc6]">{content.titleLine2}</span>
          </h2>
          <p className="max-w-2xl text-body-lg text-white/85">{content.description}</p>
        </Reveal>

        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          <ZaloButton className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-zalo px-8 text-[16px] font-semibold text-white shadow-[0_12px_32px_rgba(0,104,255,0.5)] transition-all hover:bg-zalo-hover hover:shadow-[0_18px_44px_rgba(0,104,255,0.6)]">
            <MessageCircle className="size-6" aria-hidden />
            Tư vấn &amp; đặt hàng qua Zalo
          </ZaloButton>
          <a
            href={`tel:${contact.hotline.replace(/\s/g, "")}`}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-white/10 px-6 text-[15px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <Phone className="size-5" aria-hidden />
            Hotline {contact.hotline}
          </a>
        </div>

        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 pt-2 text-body-sm text-white/75">
          {content.trust.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <CheckCircle2 className="size-[18px]" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
