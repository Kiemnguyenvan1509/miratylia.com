import { MessageCircle } from "lucide-react";
import { ZaloButton } from "./ZaloButton";

/** Nút Zalo nổi cố định góc phải dưới (Đặc Tả: vị trí số 5). */
export function FloatingZalo() {
  return (
    <aside
      aria-label="Tư vấn nhanh qua Zalo"
      className="fixed right-4 z-40 sm:right-8"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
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
