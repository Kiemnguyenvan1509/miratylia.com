import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight, ChevronDown, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { categories, site, type CategorySlug } from "@/config/site";
import { getPublicSettings } from "@/lib/content";
import { facebookChatUrl, tiktokUrl } from "@/lib/socials";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";
import { SocialIcon } from "@/components/icons/SocialIcon";
import { ZaloButton } from "@/components/zalo/ZaloButton";

/** Năm hiện tại, được cache và làm mới hằng ngày (Cache Components không cho gọi `new Date()` trực tiếp khi prerender). */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * Footer (BRIEF mục 6 + Đặc Tả): logo & giới thiệu, liên hệ (hotline + Zalo),
 * địa chỉ & bản đồ, chính sách (chỉ hiển thị ở footer, dạng mở/đóng), mạng xã hội, bản quyền.
 */
export async function SiteFooter() {
  const contact = await getPublicSettings();
  const facebookUrl = facebookChatUrl(contact.socials);
  const tiktok = tiktokUrl(contact.socials);
  // Facebook, TikTok đã có nút riêng ở cột Liên hệ → hàng icon chỉ còn các mạng khác (Instagram).
  const socials = contact.socials.filter(
    (s) => s.url && !(s.name === "Facebook" && facebookUrl) && !(s.name === "TikTok" && tiktok),
  );
  // Số nút nổi góc phải dưới trên điện thoại (Zalo luôn có) → chừa đủ chỗ cuối footer.
  const floatingCount = 1 + (facebookUrl ? 1 : 0) + (tiktok ? 1 : 0);
  const tel = contact.hotline.replace(/\s/g, "");

  return (
    <footer className="cv-auto mt-auto w-full border-t border-on-surface-variant/10 bg-canvas text-on-surface">
      <Container className="grid grid-cols-1 gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        {/* 1. Thương hiệu */}
        <div className="flex flex-col gap-4">
          <Logo variant="stacked" className="h-28" />
          <p className="text-body-sm leading-relaxed text-on-surface-variant">{site.tagline}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            {(Object.keys(categories) as CategorySlug[]).map((slug) => (
              <li key={slug}>
                <Link
                  href={categories[slug].href}
                  className="inline-flex min-h-11 items-center gap-1.5 text-body-sm text-on-surface-variant hover:text-primary"
                >
                  <span className="size-2 rounded-full" style={{ background: categories[slug].accent }} aria-hidden />
                  {categories[slug].name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cam-nang" className="inline-flex min-h-11 items-center text-body-sm text-on-surface-variant hover:text-primary">
                Cẩm nang
              </Link>
            </li>
          </ul>
        </div>

        {/* 2. Liên hệ — vị trí nút Zalo số 6 (footer: hotline + Zalo) */}
        <div className="flex flex-col gap-3">
          <h2 className="mb-1 text-headline-sm">Liên hệ</h2>
          <a href={`tel:${tel}`} className="flex min-h-11 items-center gap-2.5 text-body-sm text-on-surface-variant hover:text-primary">
            <Phone className="size-[18px] text-primary" aria-hidden />
            Hotline: {contact.hotline}
          </a>
          <div className="flex items-center gap-2.5 text-body-sm text-on-surface-variant">
            <Clock className="size-[18px] text-primary" aria-hidden />
            {contact.openingHours}
          </div>
          {/* Các nút chat rộng bằng nhau (giãn theo nút rộng nhất) */}
          <div className="mt-2 flex w-fit flex-col gap-3">
          <ZaloButton className="inline-flex min-h-11 w-full items-center gap-2 rounded-zalo bg-zalo px-5 text-label-button text-white transition-all hover:bg-zalo-hover hover:shadow-zalo">
            <MessageCircle className="size-[18px]" aria-hidden />
            Chat Zalo với cửa hàng
          </ZaloButton>
          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center gap-2 rounded-zalo bg-facebook px-5 text-label-button text-white transition-all hover:bg-facebook-hover hover:shadow-facebook"
            >
              <SocialIcon name="Facebook" />
              Chat Facebook với cửa hàng
            </a>
          )}
          {tiktok && (
            <a
              href={tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center gap-2 rounded-zalo bg-tiktok px-5 text-label-button text-white transition-all hover:bg-tiktok-hover hover:shadow-tiktok"
            >
              <SocialIcon name="TikTok" />
              Xem TikTok của cửa hàng
            </a>
          )}
          </div>
        </div>

        {/* 3. Cửa hàng */}
        <div className="flex flex-col gap-3">
          <h2 className="mb-1 text-headline-sm">Cửa hàng</h2>
          <div className="flex items-start gap-2.5 text-body-sm text-on-surface-variant">
            <MapPin className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden />
            {contact.address}
          </div>
          <a
            href={contact.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex min-h-11 items-center justify-between rounded-lg bg-surface-container-high px-3 text-body-sm font-medium text-on-surface transition-colors hover:text-primary"
          >
            Bản đồ chỉ đường
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
          {socials.length > 0 && (
            <div className="flex items-center gap-2 pt-2">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="flex size-10 items-center justify-center rounded-full bg-surface-container text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary"
                >
                  <SocialIcon name={s.name} />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* 4. Chính sách — chỉ đặt ở footer (quyết định giai đoạn 3) */}
        <div className="flex flex-col gap-2">
          <h2 className="mb-1 text-headline-sm">Chính sách</h2>
          {contact.policies.map((p) => (
            <details key={p.title} className="group border-b border-charcoal/8 last:border-0">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-body-sm text-on-surface-variant transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                {p.title}
                <ChevronDown className="size-4 transition-transform duration-300 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-3 text-body-sm leading-relaxed text-on-surface-variant/90">{p.content}</p>
            </details>
          ))}
        </div>
      </Container>

      {/* Mobile: chừa chỗ cho các nút nổi (mỗi nút 56px + khoảng cách 12px + lề) để không che dòng bản quyền */}
      <div
        className={`w-full bg-[#f5efeb] pt-5 sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] ${
          ["", "pb-[calc(5.5rem+env(safe-area-inset-bottom))]", "pb-[calc(9.5rem+env(safe-area-inset-bottom))]",
            "pb-[calc(13.75rem+env(safe-area-inset-bottom))]"][floatingCount]
        }`}
      >
        <Container>
          <p className="text-center text-body-sm text-on-surface-variant">
            © <CopyrightYear /> {site.name}. Tư vấn và đặt hàng trực tiếp qua Zalo.
          </p>
        </Container>
      </div>
    </footer>
  );
}
