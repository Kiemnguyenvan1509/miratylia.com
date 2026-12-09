"use client";

/**
 * Upload ảnh trong trang quản trị.
 * Trình duyệt thu nhỏ ảnh (tối đa 2400px, JPEG) TRƯỚC khi gửi: ảnh chụp điện thoại 5–10MB còn ~1MB → upload nhanh
 * trên 4G. Server nén tiếp sang WebP 1600px (lib/uploads.ts).
 */
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { uploadImageAction } from "@/app/admin/(panel)/actions";
import { useFieldError } from "./form";
import { Spinner } from "./loading";

const MAX_SIDE = 2400;

async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 3_000_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
    return blob ?? file;
  } catch {
    return file; // trình duyệt không đọc được (vd HEIC) → gửi file gốc, server tự xử lý
  }
}

export async function uploadFile(file: File, folder: "products" | "collections" | "content" | "posts") {
  const blob = await shrink(file);
  const fd = new FormData();
  fd.set("file", new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: blob.type || file.type }));
  fd.set("folder", folder);
  const res = await uploadImageAction(fd);
  if (!res.ok) throw new Error(res.error);
  return res.data!.url;
}

function Thumb({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} fill sizes="200px" className="object-cover" />;
}

/**
 * Một ảnh (hero, ảnh bìa...).
 * `removable`: ảnh không bắt buộc → có thêm nút "Xóa ảnh" (gọi onChange("")). Ảnh bắt buộc thì chỉ cho đổi.
 */
export function ImageField({
  value, onChange, folder = "content", name, aspect = "aspect-[4/3]", removable = false, removeLabel = "Xóa ảnh",
}: {
  value: string;
  onChange: (url: string) => void;
  folder?: "collections" | "content" | "posts";
  name?: string;
  aspect?: string;
  removable?: boolean;
  removeLabel?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fieldError = useFieldError(name);

  async function pick(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      onChange(await uploadFile(file, folder));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2" data-error={fieldError ? "" : undefined}>
      <div className={`relative w-full max-w-md overflow-hidden rounded-xl bg-charcoal/5 ${aspect}`}>
        {value && <Thumb src={value} alt="" />}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files)} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="admin-btn admin-btn-ghost w-fit" onClick={() => input.current?.click()} disabled={busy} aria-busy={busy}>
          {busy ? <Spinner /> : <ImagePlus className="size-4" />} {busy ? "Đang tải ảnh…" : value ? "Đổi ảnh" : "Chọn ảnh"}
        </button>
        {removable && value && !busy && (
          <button type="button" className="admin-btn admin-btn-danger w-fit" onClick={() => onChange("")}>
            <Trash2 className="size-4" /> {removeLabel}
          </button>
        )}
      </div>
      {(err || fieldError) && <span className="text-[13px] font-medium text-red-700">{err ?? fieldError}</span>}
    </div>
  );
}

/** Nhiều ảnh sản phẩm: ảnh đầu tiên là ảnh đại diện. */
export function ProductImages({
  images, onChange, max, altFallback,
}: { images: { url: string; alt: string }[]; onChange: (v: { url: string; alt: string }[]) => void; max: number; altFallback: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [err, setErr] = useState<string | null>(null);
  const fieldError = useFieldError("images");

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    const list = [...files].slice(0, max - images.length);
    if (files.length > list.length) setErr(`Chỉ thêm được ${max} ảnh — bỏ bớt ảnh cũ nếu cần`);
    else setErr(null);
    setBusy(list.length);
    setProgress({ done: 0, total: list.length });
    let current = images;
    for (const [i, file] of list.entries()) {
      setProgress({ done: i, total: list.length });
      try {
        const url = await uploadFile(file, "products");
        current = [...current, { url, alt: altFallback }];
        onChange(current);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Không tải được ảnh");
      }
      setBusy((n) => n - 1);
    }
    if (input.current) input.current.value = "";
  }

  const move = (from: number, to: number) => {
    const next = [...images];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3" data-error={fieldError ? "" : undefined}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.url} className="flex flex-col gap-2 rounded-xl border border-charcoal/10 bg-white p-2">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-charcoal/5">
              <Thumb src={img.url} alt={img.alt} />
              {i === 0 && (
                <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-bronze px-2 py-0.5 text-[12px] font-semibold text-white">
                  <Star className="size-3" /> Ảnh đại diện
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-1">
              <div className="flex gap-1">
                <button type="button" aria-label="Sang trái" disabled={i === 0} onClick={() => move(i, i - 1)} className="flex size-9 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30">
                  <ArrowLeft className="size-4" />
                </button>
                <button type="button" aria-label="Sang phải" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} className="flex size-9 items-center justify-center rounded-lg border border-charcoal/15 disabled:opacity-30">
                  <ArrowRight className="size-4" />
                </button>
              </div>
              <div className="flex gap-1">
                {i > 0 && (
                  <button type="button" title="Đặt làm ảnh đại diện" aria-label="Đặt làm ảnh đại diện" onClick={() => move(i, 0)} className="flex size-9 items-center justify-center rounded-lg border border-charcoal/15 hover:text-primary">
                    <Star className="size-4" />
                  </button>
                )}
                <button type="button" aria-label="Xóa ảnh" onClick={() => onChange(images.filter((_, j) => j !== i))} className="flex size-9 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <li key={`busy-${i}`} className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-charcoal/20">
            <Loader2 className="size-6 animate-spin text-primary" />
          </li>
        ))}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => pick(e.target.files)} />
      {(busy > 0 || images.length < max) && (
        <button type="button" className="admin-btn admin-btn-ghost w-fit" onClick={() => input.current?.click()} disabled={busy > 0} aria-busy={busy > 0}>
          {busy > 0 ? <Spinner /> : <ImagePlus className="size-4" />}
          {busy > 0 ? `Đang tải ảnh (${progress.done + 1}/${progress.total})…` : `Thêm ảnh (${images.length}/${max})`}
        </button>
      )}
      <span className="admin-hint">Chụp vuông hoặc dọc 4:5, nền sạch. Ảnh được tự thu nhỏ và nén khi tải lên. Bấm ★ để chọn ảnh đại diện.</span>
      {(err || fieldError) && <span className="text-[13px] font-medium text-red-700">{err ?? fieldError}</span>}
    </div>
  );
}
