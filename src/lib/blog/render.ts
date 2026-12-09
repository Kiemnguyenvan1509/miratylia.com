/**
 * Nội dung bài viết (JSON của trình soạn thảo Tiptap) → HTML an toàn để hiển thị trên website.
 *
 * Không dùng HTML do trình duyệt gửi lên: chỉ dựng lại từ các loại khối/định dạng đã biết (danh sách trắng),
 * mọi chữ đều được escape, link chỉ nhận http(s)/mailto/tel/đường dẫn nội bộ, ảnh chỉ nhận ảnh đã upload.
 * → Bài dán từ Word/web có chứa mã độc cũng không chèn được script vào trang.
 */

import { site } from "@/config/site";

export type RichNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  marks?: { type?: string; attrs?: Record<string, unknown> }[];
  text?: string;
  content?: RichNode[];
};

export const EMPTY_DOC: RichNode = { type: "doc", content: [] };

/** Ảnh trong bài: chỉ ảnh đã tải lên website (hoặc ảnh mẫu). */
export const LOCAL_IMAGE_RE = /^\/(uploads|mock)\/[\w./-]+$/;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Link hợp lệ → href đã làm sạch; không hợp lệ (javascript:, data:...) → null. */
export function safeHref(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const href = raw.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return href;
  if (/^\/(?!\/)/.test(href) || href.startsWith("#")) return href;
  return null;
}

/** Link sang trang web khác (mở tab mới). Link tuyệt đối về chính website (miratylia.com, www.) là link nội bộ. */
function isExternal(href: string) {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).hostname.replace(/^www\./, "") !== site.domain;
  } catch {
    return true;
  }
}

function renderMarks(text: string, marks: RichNode["marks"]) {
  let html = escapeHtml(text);
  for (const mark of marks ?? []) {
    switch (mark.type) {
      case "bold":
        html = `<strong>${html}</strong>`;
        break;
      case "italic":
        html = `<em>${html}</em>`;
        break;
      case "underline":
        html = `<u>${html}</u>`;
        break;
      case "strike":
        html = `<s>${html}</s>`;
        break;
      case "code":
        html = `<code>${html}</code>`;
        break;
      case "link": {
        const href = safeHref(mark.attrs?.href);
        if (href) {
          const ext = isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
          html = `<a href="${escapeHtml(href)}"${ext}>${html}</a>`;
        }
        break;
      }
    }
  }
  return html;
}

function renderChildren(node: RichNode): string {
  return (node.content ?? []).map(renderNode).join("");
}

function renderNode(node: RichNode): string {
  switch (node.type) {
    case "doc":
      return renderChildren(node);
    case "text":
      return renderMarks(node.text ?? "", node.marks);
    case "paragraph": {
      const inner = renderChildren(node);
      return inner ? `<p>${inner}</p>` : "";
    }
    case "heading": {
      // Tiêu đề bài đã là H1 → nội dung chỉ dùng H2/H3.
      const tag = Number(node.attrs?.level) <= 2 ? "h2" : "h3";
      const inner = renderChildren(node);
      return inner ? `<${tag}>${inner}</${tag}>` : "";
    }
    case "bulletList":
      return `<ul>${renderChildren(node)}</ul>`;
    case "orderedList": {
      const start = Number(node.attrs?.start);
      return `<ol${Number.isInteger(start) && start > 1 ? ` start="${start}"` : ""}>${renderChildren(node)}</ol>`;
    }
    case "listItem":
      return `<li>${renderChildren(node)}</li>`;
    case "blockquote":
      return `<blockquote>${renderChildren(node)}</blockquote>`;
    case "codeBlock":
      return `<pre>${escapeHtml(plainText(node))}</pre>`;
    case "hardBreak":
      return "<br>";
    case "horizontalRule":
      return "<hr>";
    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      if (!LOCAL_IMAGE_RE.test(src)) return "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const caption = typeof node.attrs?.title === "string" ? node.attrs.title.trim() : "";
      return (
        `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(alt || caption)}" loading="lazy" decoding="async">` +
        (caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "") +
        "</figure>"
      );
    }
    default:
      // Loại khối lạ (dán từ nơi khác): giữ lại chữ bên trong, bỏ định dạng.
      return renderChildren(node);
  }
}

export function renderPostHtml(doc: RichNode | null | undefined): string {
  return doc ? renderNode(doc) : "";
}

/** Toàn bộ chữ trong bài (tìm kiếm, tính thời gian đọc, mô tả tự động). */
export function plainText(node: RichNode | null | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  const sep = node.type === "paragraph" || node.type === "heading" || node.type === "listItem" ? " " : "";
  return (node.content ?? []).map(plainText).join(sep) + sep;
}

/** Số phút đọc (~220 từ/phút), tối thiểu 1. */
export function readingMinutes(doc: RichNode | null | undefined): number {
  const words = plainText(doc).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Mọi đường dẫn ảnh trong bài. */
export function imageSources(node: RichNode | null | undefined, out: string[] = []): string[] {
  if (!node) return out;
  if (node.type === "image" && typeof node.attrs?.src === "string") out.push(node.attrs.src);
  for (const c of node.content ?? []) imageSources(c, out);
  return out;
}
