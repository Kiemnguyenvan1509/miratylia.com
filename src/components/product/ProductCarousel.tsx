"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

type ProductCarouselProps = {
  title: string;
  children: ReactNode;
  /** Màu thanh tiến trình (theo danh mục) */
  accent?: string;
};

/**
 * Carousel sản phẩm vuốt ngang (BRIEF mục 4 + Quy chuẩn 05 trong bản Stitch):
 * - Mobile: vuốt ngang tự nhiên, scroll-snap; thẻ chiếm ~80% chiều rộng để lộ thẻ kế tiếp.
 * - Desktop: kéo bằng chuột + nút trái/phải.
 * - Dấu hiệu còn sản phẩm phía sau: viền mờ ở mép, thanh tiến trình, dòng "Vuốt để xem thêm".
 * Chỉ carousel được cuộn ngang, trang không cuộn ngang.
 */
export function ProductCarousel({ title, children, accent = "var(--color-primary)" }: ProductCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);
  const [visibleRatio, setVisibleRatio] = useState(1);
  const drag = useRef<{ startX: number; startScroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setVisibleRatio(el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  function scrollByCard(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  // Kéo bằng chuột trên desktop (cảm ứng dùng cuộn gốc của trình duyệt).
  function onPointerDown(e: React.PointerEvent<HTMLUListElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = trackRef.current!;
    drag.current = { startX: e.clientX, startScroll: el.scrollLeft, moved: false };
  }
  function onPointerMove(e: React.PointerEvent<HTMLUListElement>) {
    const d = drag.current;
    const el = trackRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.style.scrollSnapType = "none";
      el.style.scrollBehavior = "auto";
      el.style.cursor = "grabbing";
    }
    if (d.moved) el.scrollLeft = d.startScroll - dx * 1.2;
  }
  function endDrag(e: React.PointerEvent<HTMLUListElement>) {
    const d = drag.current;
    const el = trackRef.current;
    drag.current = null;
    if (!d?.moved || !el) return;
    suppressClick.current = true;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.style.cursor = "";
    el.style.scrollBehavior = "";
    // Bật lại snap để thẻ tự căn vào vị trí.
    el.style.scrollSnapType = "";
  }

  const items = Children.toArray(children);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-title-md text-on-surface">{title}</h3>
          <span className="text-body-sm text-secondary">
            {items.length} sản phẩm · <span className="md:hidden">Vuốt để xem thêm</span>
            <span className="hidden md:inline">Kéo hoặc dùng mũi tên để xem thêm</span>
          </span>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            aria-label={`${title}: xem sản phẩm trước`}
            className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface shadow-sm transition-all hover:shadow-md disabled:cursor-default disabled:opacity-35 disabled:shadow-none"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            aria-label={`${title}: xem sản phẩm tiếp theo`}
            className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface shadow-sm transition-all hover:shadow-md disabled:cursor-default disabled:opacity-35 disabled:shadow-none"
          >
            <ArrowRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative">
        <ul
          ref={trackRef}
          aria-label={title}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.preventDefault();
              e.stopPropagation();
              suppressClick.current = false;
            }
          }}
          onDragStart={(e) => e.preventDefault()}
          className="scrollbar-none -mx-margin-mobile flex snap-x snap-mandatory scroll-px-margin-mobile gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-margin-mobile pt-1 pb-5 sm:gap-6 md:cursor-grab lg:mx-0 lg:scroll-px-0 lg:px-0"
        >
          {items.map((child, i) => (
            <li key={i} className="w-[78%] shrink-0 snap-start sm:w-[300px] lg:w-[310px]">
              {child}
            </li>
          ))}
        </ul>
        {/* Viền mờ báo hiệu còn nội dung (desktop) */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 right-0 hidden w-20 bg-gradient-to-l from-canvas/90 to-transparent transition-opacity duration-300 lg:block ${
            canNext ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 left-0 hidden w-20 bg-gradient-to-r from-canvas/90 to-transparent transition-opacity duration-300 lg:block ${
            canPrev ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Thanh tiến trình cuộn */}
      {visibleRatio < 0.99 && (
        <div aria-hidden className="relative mx-auto h-[3px] w-32 overflow-hidden rounded-full bg-charcoal/10">
          <div
            className="absolute inset-y-0 rounded-full transition-[left] duration-150"
            style={{
              width: `${Math.max(visibleRatio * 100, 18)}%`,
              left: `${progress * (100 - Math.max(visibleRatio * 100, 18))}%`,
              background: accent,
            }}
          />
        </div>
      )}
    </div>
  );
}
