"use client";

/**
 * Trình soạn thảo bài viết "như Word" (Tiptap). Lưu dạng JSON; website dựng HTML an toàn từ JSON này
 * (lib/blog/render.ts) nên khung soạn thảo dùng chung class `.article-content` với trang bài viết
 * → admin thấy gần đúng như khách sẽ thấy.
 *
 * Ảnh: chèn qua nút "Chèn ảnh" (tải lên, nén WebP như ảnh sản phẩm). Bấm vào một ảnh trong bài → thanh "Ảnh đang chọn"
 * hiện ra để đổi ảnh, sửa chú thích hoặc xóa. Ảnh dán từ trang khác bị đánh dấu cảnh báo (server từ chối lưu ảnh ngoài).
 */
import { useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  AlertTriangle, Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Pilcrow, Quote,
  Redo2, RefreshCw, RemoveFormatting, Strikethrough, Trash2, Underline, Undo2, Unlink,
} from "lucide-react";
import { LOCAL_IMAGE_RE, type RichNode } from "@/lib/blog/render";
import { useFieldError } from "./form";
import { uploadFile } from "./images";

function ToolButton({
  label, onClick, active, disabled, children,
}: { label: string; onClick: () => void; active?: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Giữ vùng chọn trong khung soạn thảo khi bấm nút.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex size-9 shrink-0 items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
        active ? "bg-bronze text-white" : "text-charcoal/80 hover:bg-charcoal/10"
      }`}
    >
      {children}
    </button>
  );
}

/** Chọn (NodeSelection) ảnh có đường dẫn `src` → thanh "Ảnh đang chọn" hiện ra ngay sau khi chèn/đổi ảnh. */
function selectImage(editor: Editor, src: string) {
  let found: number | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (found === null && node.type.name === "image" && node.attrs.src === src) found = pos;
    return found === null;
  });
  if (found !== null) editor.chain().focus().setNodeSelection(found).run();
}

/** Thanh công cụ cho ảnh đang được chọn trong bài: đổi ảnh, sửa chú thích, xóa. */
function ImageBar({ editor, onReplace, uploading }: { editor: Editor; onReplace: () => void; uploading: boolean }) {
  const attrs = editor.getAttributes("image") as { src?: string; title?: string | null; alt?: string | null };
  const caption = attrs.title ?? attrs.alt ?? "";
  const external = !!attrs.src && !LOCAL_IMAGE_RE.test(attrs.src);
  return (
    <div className="flex flex-col gap-2 border-b border-bronze-light/40 bg-blush/40 p-2.5 sm:flex-row sm:items-center">
      <span className="shrink-0 text-[13px] font-semibold text-bronze-deep">Ảnh đang chọn</span>
      <input
        className="admin-input min-h-10 flex-1 !py-1.5"
        value={caption}
        // Gõ ở đây không làm mất ảnh đang chọn (không focus lại khung soạn thảo).
        onChange={(ev) => {
          const v = ev.target.value;
          editor.chain().updateAttributes("image", { title: v.trim() ? v : null, alt: v.trim() }).run();
        }}
        maxLength={200}
        placeholder="Chú thích ảnh (hiện dưới ảnh, cũng là mô tả ảnh cho Google)"
        aria-label="Chú thích ảnh"
      />
      <div className="flex gap-2">
        <button type="button" className="admin-btn admin-btn-ghost min-h-10" onClick={onReplace} disabled={uploading} aria-busy={uploading}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} Đổi ảnh
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-danger min-h-10"
          onClick={() => editor.chain().focus().deleteSelection().run()}
        >
          <Trash2 className="size-4" /> Xóa ảnh
        </button>
      </div>
      {external && (
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-red-700 sm:basis-full">
          <AlertTriangle className="size-4 shrink-0" /> Ảnh này dán từ trang khác, website sẽ không lưu — bấm “Đổi ảnh” để tải ảnh lên hoặc “Xóa ảnh”.
        </span>
      )}
    </div>
  );
}

const Divider = () => <span className="mx-1 h-6 w-px shrink-0 bg-charcoal/15" aria-hidden />;

function setLink(editor: Editor) {
  const prev = (editor.getAttributes("link").href as string | undefined) ?? "";
  const url = window.prompt("Dán đường dẫn (vd https://miratylia.com/nuoc-hoa hoặc /nuoc-hoa).\nĐể trống để bỏ link.", prev);
  if (url === null) return;
  const href = url.trim();
  if (!href) {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  const normalized = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : `https://${href}`;
  editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
}

export function RichTextEditor({
  value, onChange, name, placeholder = "Bắt đầu viết bài…",
}: { value: RichNode; onChange: (doc: RichNode) => void; name?: string; placeholder?: string }) {
  const fileInput = useRef<HTMLInputElement>(null);
  /** Nút chọn file dùng chung: chèn ảnh mới hay thay ảnh đang chọn. */
  const pickMode = useRef<"insert" | "replace">("insert");
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fieldError = useFieldError(name);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ allowBase64: false }),
    ],
    content: value as JSONContent,
    editorProps: {
      attributes: {
        class: "article-content min-h-[360px] px-4 py-4 outline-none sm:px-6",
        "aria-label": "Nội dung bài viết",
        "data-placeholder": placeholder,
      },
    },
    // getJSON() trả về `attrs` là object không có prototype (ProseMirror tạo bằng Object.create(null)).
    // Gửi nguyên như vậy lên Server Action thì React chỉ gửi "tham chiếu tạm", server đọc attrs.src sẽ lỗi
    // → chuyển về JSON thường trước khi lưu vào form.
    onUpdate: ({ editor }) => onChange(JSON.parse(JSON.stringify(editor.getJSON())) as RichNode),
  });

  function pickFile(mode: "insert" | "replace") {
    pickMode.current = mode;
    fileInput.current?.click();
  }

  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file || !editor) return;
    setUploading(true);
    setErr(null);
    try {
      const src = await uploadFile(file, "posts");
      if (pickMode.current === "replace" && editor.isActive("image")) {
        // Giữ nguyên chú thích, chỉ thay ảnh.
        editor.chain().updateAttributes("image", { src }).run();
      } else {
        editor.chain().focus().setImage({ src, alt: "" }).run();
      }
      selectImage(editor, src);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const e = editor;
  const isEmpty = !e || e.isEmpty;

  return (
    <div className="flex flex-col gap-2" data-error={fieldError ? "" : undefined}>
      <div className={`overflow-hidden rounded-xl border bg-white ${fieldError ? "border-red-600" : "border-charcoal/15"}`}>
        {/* Thanh công cụ dính trên đầu khi cuộn bài dài */}
        <div className="sticky top-0 z-10">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-charcoal/10 bg-[#faf8f5] p-1.5">
          <ToolButton label="Hoàn tác" onClick={() => e?.chain().focus().undo().run()} disabled={!e?.can().undo()}>
            <Undo2 className="size-4" />
          </ToolButton>
          <ToolButton label="Làm lại" onClick={() => e?.chain().focus().redo().run()} disabled={!e?.can().redo()}>
            <Redo2 className="size-4" />
          </ToolButton>
          <Divider />
          <ToolButton label="Đoạn văn" onClick={() => e?.chain().focus().setParagraph().run()} active={e?.isActive("paragraph")}>
            <Pilcrow className="size-4" />
          </ToolButton>
          <ToolButton label="Tiêu đề lớn (H2)" onClick={() => e?.chain().focus().toggleHeading({ level: 2 }).run()} active={e?.isActive("heading", { level: 2 })}>
            <Heading2 className="size-4" />
          </ToolButton>
          <ToolButton label="Tiêu đề nhỏ (H3)" onClick={() => e?.chain().focus().toggleHeading({ level: 3 }).run()} active={e?.isActive("heading", { level: 3 })}>
            <Heading3 className="size-4" />
          </ToolButton>
          <Divider />
          <ToolButton label="In đậm (Ctrl+B)" onClick={() => e?.chain().focus().toggleBold().run()} active={e?.isActive("bold")}>
            <Bold className="size-4" />
          </ToolButton>
          <ToolButton label="In nghiêng (Ctrl+I)" onClick={() => e?.chain().focus().toggleItalic().run()} active={e?.isActive("italic")}>
            <Italic className="size-4" />
          </ToolButton>
          <ToolButton label="Gạch chân (Ctrl+U)" onClick={() => e?.chain().focus().toggleUnderline().run()} active={e?.isActive("underline")}>
            <Underline className="size-4" />
          </ToolButton>
          <ToolButton label="Gạch ngang" onClick={() => e?.chain().focus().toggleStrike().run()} active={e?.isActive("strike")}>
            <Strikethrough className="size-4" />
          </ToolButton>
          <Divider />
          <ToolButton label="Danh sách chấm" onClick={() => e?.chain().focus().toggleBulletList().run()} active={e?.isActive("bulletList")}>
            <List className="size-4" />
          </ToolButton>
          <ToolButton label="Danh sách số" onClick={() => e?.chain().focus().toggleOrderedList().run()} active={e?.isActive("orderedList")}>
            <ListOrdered className="size-4" />
          </ToolButton>
          <ToolButton label="Trích dẫn" onClick={() => e?.chain().focus().toggleBlockquote().run()} active={e?.isActive("blockquote")}>
            <Quote className="size-4" />
          </ToolButton>
          <ToolButton label="Đường kẻ ngang" onClick={() => e?.chain().focus().setHorizontalRule().run()}>
            <Minus className="size-4" />
          </ToolButton>
          <Divider />
          <ToolButton label="Chèn / sửa link" onClick={() => e && setLink(e)} active={e?.isActive("link")}>
            <Link2 className="size-4" />
          </ToolButton>
          <ToolButton label="Bỏ link" onClick={() => e?.chain().focus().extendMarkRange("link").unsetLink().run()} disabled={!e?.isActive("link")}>
            <Unlink className="size-4" />
          </ToolButton>
          <ToolButton label="Chèn ảnh" onClick={() => pickFile("insert")} disabled={uploading}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          </ToolButton>
          <ToolButton label="Xóa định dạng" onClick={() => e?.chain().focus().unsetAllMarks().clearNodes().run()}>
            <RemoveFormatting className="size-4" />
          </ToolButton>
        </div>
        {/* Thanh "Ảnh đang chọn" dính cùng thanh công cụ */}
        {e?.isActive("image") && <ImageBar editor={e} onReplace={() => pickFile("replace")} uploading={uploading} />}
        </div>

        <div className="relative">
          {isEmpty && (
            <span className="pointer-events-none absolute top-4 left-4 text-body-lg text-charcoal/40 sm:left-6" aria-hidden>
              {placeholder}
            </span>
          )}
          <EditorContent editor={editor} />
        </div>
      </div>
      <input ref={fileInput} type="file" accept="image/*" className="sr-only" onChange={(ev) => onFile(ev.target.files)} />
      {uploading ? (
        <span className="admin-hint">Đang tải ảnh lên…</span>
      ) : (
        <span className="admin-hint">Bấm vào ảnh trong bài để đổi ảnh, sửa chú thích hoặc xóa ảnh.</span>
      )}
      {(err || fieldError) && <span className="text-[13px] font-medium text-red-700">{err ?? fieldError}</span>}
    </div>
  );
}
