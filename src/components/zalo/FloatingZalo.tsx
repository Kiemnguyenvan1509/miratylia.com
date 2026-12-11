import { MessageCircle } from "lucide-react";
import { getPublicSettings } from "@/lib/content";
import { facebookChatUrl } from "@/lib/facebook";
import { SocialIcon } from "@/components/icons/SocialIcon";
import { ZaloButton } from "./ZaloButton";

/**
 * Nút tư vấn nổi cố định góc phải dưới (Đặc Tả: vị trí số 5): Zalo ở dưới cùng (nút chính, có hiệu ứng sóng),
 * Facebook xếp phía trên nếu admin đã nhập link Fanpage. Điện thoại: chỉ hiện biểu tượng tròn.
 */
export async function FloatingZalo() {
  const facebookUrl = facebookChatUrl((await getPublicSettings()).socials);
  return (
    <aside
      aria-label="Tư vấn nhanh qua Zalo và Facebook"
      className="fixed right-4 z-40 flex flex-col items-end gap-3 sm:right-8"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      {facebookUrl && (
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Tư vấn qua Facebook"
          className="flex min-h-14 min-w-14 items-center justify-center gap-3 rounded-full bg-facebook text-white shadow-[0_12px_32px_rgba(24,119,242,0.4)] transition-all duration-300 hover:bg-facebook-hover hover:shadow-[0_16px_40px_rgba(24,119,242,0.5)] sm:py-3.5 sm:pr-5 sm:pl-4"
        >
          <SocialIcon name="Facebook" className="size-6 sm:size-[22px]" />
          <span className="hidden flex-col text-left sm:flex">
            <span className="text-[10px] leading-none font-semibold tracking-[0.15em] text-white uppercase">
              Facebook
            </span>
            <span className="text-label-button leading-tight">Tư vấn ngay</span>
          </span>
        </a>
      )}
      <ZaloButton
        aria-label="Tư vấn qua Zalo"
        className="group relative flex min-h-14 min-w-14 items-center justify-center gap-3 rounded-full bg-zalo text-white shadow-[0_12px_32px_rgba(0,104,255,0.4)] transition-all duration-300 hover:bg-zalo-hover hover:shadow-[0_16px_40px_rgba(0,104,255,0.5)] sm:py-3.5 sm:pr-5 sm:pl-4"
      >
        <span className="absolute -inset-1 -z-10 animate-ping rounded-full bg-zalo/25 [animation-duration:2.4s]" aria-hidden />
        <MessageCircle className="size-6 sm:size-[22px]" aria-hidden />
        <span className="hidden flex-col text-left sm:flex">
          <span className="text-[10px] leading-none font-semibold tracking-[0.15em] text-white uppercase">
            Zalo
          </span>
          <span className="text-label-button leading-tight">Tư vấn ngay</span>
        </span>
      </ZaloButton>
    </aside>
  );
}
