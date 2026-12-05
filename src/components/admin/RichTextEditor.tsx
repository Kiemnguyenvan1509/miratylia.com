"use client";

/**
 * Trình soạn thảo bài viết "như Word" (Tiptap). Lưu dạng JSON; website dựng HTML an toàn từ JSON này
 * (lib/blog/render.ts) nên khung soạn thảo dùng chung class `.article-content` với trang bài viết
 * → admin thấy gần đúng như khách sẽ thấy.
 *
 * Ảnh: chỉ chèn qua nút "Chèn ảnh" (tải lên, nén WebP như ảnh sản phẩm). Ảnh dán kèm khi copy từ Word/web
 * bị bỏ qua — server cũng từ chối ảnh không nằm trên website.
 */
import { useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Pilcrow, Quote, Redo2,
  RemoveFormatting, Strikethrough, Underline, Undo2, Unlink,
} from "lucide-react";
import type { RichNode } from "@/lib/blog/render";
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
    onUpdate: ({ editor }) => onChange(editor.getJSON() as RichNode),
  });

  async function insertImage(files: FileList | null) {
    const file = files?.[0];
    if (!file || !editor) return;
    setUploading(true);
    setErr(null);
    try {
      const src = await uploadFile(file, "posts");
      const caption = window.prompt("Chú thích ảnh (hiện dưới ảnh, có thể để trống):", "") ?? "";
      editor.chain().focus().setImage({ src, alt: caption.trim(), title: caption.trim() || undefined }).run();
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
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-charcoal/10 bg-[#faf8f5] p-1.5">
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
          <ToolButton label="Chèn ảnh" onClick={() => fileInput.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          </ToolButton>
          <ToolButton label="Xóa định dạng" onClick={() => e?.chain().focus().unsetAllMarks().clearNodes().run()}>
            <RemoveFormatting className="size-4" />
          </ToolButton>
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
      <input ref={fileInput} type="file" accept="image/*" className="sr-only" onChange={(ev) => insertImage(ev.target.files)} />
      {uploading && <span className="admin-hint">Đang tải ảnh lên…</span>}
      {(err || fieldError) && <span className="text-[13px] font-medium text-red-700">{err ?? fieldError}</span>}
    </div>
  );
}
