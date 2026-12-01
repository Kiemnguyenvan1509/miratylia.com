"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/types/catalog";

/**
 * Bộ ảnh sản phẩm (Đặc Tả: "Ảnh sản phẩm lớn, nhiều góc chụp"):
 * ảnh chính lớn + dãy ảnh nhỏ khi có nhiều ảnh; desktop rê chuột để phóng to chi tiết.
 */
export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const current = images[active];

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-container shadow-soft lg:cursor-zoom-in"
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
      >
        {current && (
          <Image
            key={current.id}
            src={current.url}
            alt={current.alt || name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 760px, 100vw"
            className="object-cover transition-transform duration-300 ease-out"
            style={
              zoom
                ? { transform: "scale(1.7)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                : { transform: "scale(1)" }
            }
          />
        )}
        <span className="pointer-events-none absolute bottom-3 left-3 hidden rounded-full bg-surface-container-lowest/85 px-3 py-1 text-[11px] text-on-surface-variant backdrop-blur-sm lg:block">
          Rê chuột để xem chi tiết
        </span>
      </div>

      {images.length > 1 && (
        <ul className="scrollbar-none flex gap-3 overflow-x-auto" aria-label="Ảnh khác của sản phẩm">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === active}
                className={`relative block size-20 overflow-hidden rounded-xl transition-all sm:size-24 ${
                  i === active ? "ring-2 ring-primary ring-offset-2 ring-offset-canvas" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
