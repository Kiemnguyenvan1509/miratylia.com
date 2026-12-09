"use client";

/**
 * Bộ thành phần form dùng chung cho trang quản trị.
 * Lỗi kiểm tra từ server (fieldErrors: { "hero.title": "..." }) được đưa vào FormErrors context;
 * mỗi <Field name="hero.title"> tự hiện lỗi của mình.
 */
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Spinner } from "./loading";
import type { ActionResult } from "@/lib/admin/product-schema";

// ---------------------------------------------------------------------------
// Lỗi theo ô
// ---------------------------------------------------------------------------
const ErrorsContext = createContext<Record<string, string>>({});
export const FormErrorsProvider = ({ errors, children }: { errors: Record<string, string>; children: ReactNode }) => (
  <ErrorsContext value={errors}>{children}</ErrorsContext>
);
export function useFieldError(name?: string) {
  const errors = use(ErrorsContext);
  if (!name) return undefined;
  return errors[name] ?? Object.entries(errors).find(([k]) => k.startsWith(name + "."))?.[1];
}

export function Field({
  label, name, hint, children, className = "",
}: { label: ReactNode; name?: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  const error = useFieldError(name);
  return (
    <div className={`flex flex-col gap-1.5 ${className}`} data-error={error ? "" : undefined}>
      <span className="admin-label">{label}</span>
      {children}
      {error ? <span className="text-[13px] font-medium text-red-700">{error}</span> : hint ? <span className="admin-hint">{hint}</span> : null}
    </div>
  );
}

type InputProps = { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; list?: string; type?: string };
export const TextInput = ({ value, onChange, ...rest }: InputProps) => (
  <input className="admin-input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
);
export const TextArea = ({ value, onChange, rows = 3, ...rest }: InputProps & { rows?: number }) => (
  <textarea className="admin-input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
);
export function Select<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: readonly { value: T; label: string }[] }) {
  return (
    <select className="admin-input" value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** Ô nhập giá VND: hiển thị "1.250.000", lưu số 1250000. */
export function PriceInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="relative">
      <input
        className="admin-input pr-8"
        inputMode="numeric"
        value={value === null ? "" : new Intl.NumberFormat("vi-VN").format(value)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
          onChange(digits === "" ? null : Number(digits));
        }}
        placeholder="0"
      />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-charcoal/50">₫</span>
    </div>
  );
}

/** Công tắc bật/tắt có mô tả. */
export function Toggle({
  checked, onChange, label, description,
}: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-charcoal/10 bg-white p-3">
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        {description && <span className="admin-hint">{description}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-charcoal/20 transition-colors peer-checked:bg-bronze peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function Section({ title, description, children, actions }: { title: string; description?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="admin-card flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          {description && <p className="admin-hint">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Danh sách thêm / xóa / đổi thứ tự
// ---------------------------------------------------------------------------
export function ListEditor<T>({
  items, onChange, render, create, max = 20, min = 0, addLabel = "Thêm", itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, update: (item: T) => void, index: number) => ReactNode;
  create: () => T;
  max?: number;
  min?: number;
  addLabel?: string;
  itemLabel?: (index: number) => string;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-xl border border-charcoal/10 bg-[#fbfaf8] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-charcoal/60">{itemLabel ? itemLabel(i) : `#${i + 1}`}</span>
            <div className="flex gap-1">
              <IconButton label="Lên" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp className="size-4" /></IconButton>
              <IconButton label="Xuống" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><ArrowDown className="size-4" /></IconButton>
              <IconButton label="Xóa" disabled={items.length <= min} danger onClick={() => onChange(items.filter((_, j) => j !== i))}>
                <Trash2 className="size-4" />
              </IconButton>
            </div>
          </div>
          {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))), i)}
        </div>
      ))}
      {items.length < max && (
        <button type="button" className="admin-btn admin-btn-ghost w-fit" onClick={() => onChange([...items, create()])}>
          <Plus className="size-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}

export function IconButton({
  label, onClick, disabled, danger, children,
}: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-10 items-center justify-center rounded-lg border bg-white transition-colors disabled:opacity-30 ${
        danger ? "border-red-200 text-red-700 hover:bg-red-50" : "border-charcoal/15 hover:border-primary hover:text-primary"
      }`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Đọc / ghi theo đường dẫn "hero.highlights.0.title" (form nội dung lồng nhiều cấp)
// ---------------------------------------------------------------------------
type Path = string;
const keys = (path: Path) => path.split(".").filter(Boolean);

export function getIn(obj: unknown, path: Path): unknown {
  return keys(path).reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}

export function setIn<T>(obj: T, path: Path, value: unknown): T {
  const [head, ...rest] = keys(path);
  if (head === undefined) return value as T;
  const current = (obj as Record<string, unknown>)?.[head];
  const next = rest.length ? setIn(current, rest.join("."), value) : value;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[Number(head)] = next;
    return copy as T;
  }
  return { ...(obj as object), [head]: next } as T;
}

/**
 * Tạo hàm bind cho form nội dung: `bind("hero.title")` → { value, onChange } để gắn vào TextInput...
 * `prefix`: key trong bảng settings (vd "home") — dùng để khớp lỗi trả về "home.hero.title".
 */
export function makeBinder<T>(value: T, setValue: (fn: (prev: T) => T) => void, prefix: string) {
  const bind = <V = string,>(path: Path) => ({
    value: getIn(value, path) as V,
    onChange: (v: V) => setValue((prev) => setIn(prev, path, v)),
  });
  const name = (path: Path) => (prefix ? `${prefix}.${path}` : path);
  return { bind, name };
}

// ---------------------------------------------------------------------------
// Lưu: gọi Server Action, giữ lỗi theo ô, thông báo, cảnh báo khi rời trang chưa lưu
// ---------------------------------------------------------------------------
class SessionExpiredError extends Error {}

/**
 * Lỗi khi GỌI Server Action (không phải lỗi kiểm tra dữ liệu server trả về) → câu báo đúng nguyên nhân.
 * Bản production Next.js ẩn nội dung lỗi server, chỉ gửi kèm mã `digest` (tra trong log pm2 trên VPS).
 */
function describeSaveError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err ?? "");
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "Mất kết nối mạng — kiểm tra mạng rồi bấm Lưu lại (nội dung vẫn còn trên trang)";
  }
  if (/server action|failed-to-find/i.test(message)) {
    return "Website vừa được cập nhật — sao chép phần vừa sửa, tải lại trang (F5) rồi lưu lại";
  }
  if (err instanceof TypeError && /fetch|network|load failed/i.test(message)) {
    return "Không kết nối được máy chủ (website có thể đang khởi động lại) — đợi vài giây rồi bấm Lưu lại";
  }
  const digest = err && typeof err === "object" && "digest" in err ? String((err as { digest: unknown }).digest) : "";
  return `Máy chủ gặp lỗi khi lưu${digest ? ` (mã lỗi ${digest})` : ""} — tải lại trang rồi thử lại; nếu vẫn lỗi, gửi mã này cho kỹ thuật`;
}

export function useSaver<T>(initial: T) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save<R>(action: (v: T) => Promise<ActionResult<R>>): Promise<ActionResult<R>> {
    setPending(true);
    setStatus(null);
    try {
      const res = await action(value);
      // Không có kết quả: server đã chuyển hướng (vd phiên đăng nhập hết hạn → trang đăng nhập).
      if (!res) throw new SessionExpiredError();
      if (res.ok) {
        setErrors({});
        setSaved(value);
        setStatus({ type: "ok", text: res.message ?? "Đã lưu" });
      } else {
        setErrors(res.fieldErrors ?? {});
        setStatus({ type: "error", text: res.error });
        requestAnimationFrame(() =>
          document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
      }
      return res;
    } catch (err) {
      console.error("[admin] Lưu thất bại:", err);
      const error =
        err instanceof SessionExpiredError
          ? "Phiên đăng nhập đã hết hạn — sao chép phần vừa sửa, đăng nhập lại rồi lưu lại"
          : describeSaveError(err);
      const res = { ok: false as const, error };
      setStatus({ type: "error", text: res.error });
      return res;
    } finally {
      setPending(false);
    }
  }

  /** Đặt giá trị mới và coi như đã lưu (vd sau khi server trả về id/slug). */
  const reset = (next: T) => {
    setValue(next);
    setSaved(next);
  };

  return { value, setValue, errors, status, pending, dirty, save, reset };
}

/**
 * Thanh Lưu dính dưới màn hình (dễ bấm trên điện thoại).
 * Đang lưu: nút Lưu hiện vòng xoay, các nút đi kèm (Xem, Xóa) bị khóa để tránh bấm chồng.
 * `busy`: đang làm việc khác (vd đang xóa) → khóa nút Lưu.
 */
export function SaveBar({
  onSave, pending, dirty, status, extra, label = "Lưu thay đổi", busy = false,
}: {
  onSave: () => void;
  pending: boolean;
  dirty: boolean;
  status: { type: "ok" | "error"; text: string } | null;
  extra?: ReactNode;
  label?: string;
  busy?: boolean;
}) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-2 border-t border-charcoal/10 bg-[#f6f3ef]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="admin-btn admin-btn-primary min-w-36" onClick={onSave} disabled={pending || busy} aria-busy={pending}>
          {pending && <Spinner />}
          {pending ? "Đang lưu…" : label}
        </button>
        {extra && (
          <fieldset
            disabled={pending}
            aria-disabled={pending}
            className={`flex flex-wrap items-center gap-3 ${pending ? "pointer-events-none opacity-50" : ""}`}
          >
            {extra}
          </fieldset>
        )}
        <span
          role="status"
          className={`text-[14px] ${status?.type === "error" ? "font-medium text-red-700" : status ? "text-green-700" : "text-charcoal/60"}`}
        >
          {pending ? "" : status ? status.text : dirty ? "Có thay đổi chưa lưu" : ""}
        </span>
      </div>
    </div>
  );
}
