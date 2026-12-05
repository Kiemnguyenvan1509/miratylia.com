"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Eye, Send, Trash2, Undo2 } from "lucide-react";
import { site } from "@/config/site";
import { BLOG_PATH, POST_CATEGORY_SLUGS, postCategories, type PostCategory } from "@/config/blog";
import { slugify } from "@/lib/admin/product-schema";
import { plainText } from "@/lib/blog/render";
import type { PostInput } from "@/lib/blog/schema";
import { Field, FormErrorsProvider, SaveBar, Section, Select, TextArea, TextInput, useSaver } from "@/components/admin/form";
import { ImageField } from "@/components/admin/images";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Spinner } from "@/components/admin/loading";
import { savePostAction, trashPostAction } from "../actions";

type FormValue = PostInput;

const CATEGORY_OPTIONS = POST_CATEGORY_SLUGS.map((c) => ({ value: c, label: postCategories[c].name }));
const dateFmt = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={value.length > max ? "font-semibold text-red-700" : ""}>
      {value.length}/{max} ký tự
    </span>
  );
}

/** Khung xem trước kết quả trên Google. */
function GooglePreview({ title, slug, description }: { title: string; slug: string; description: string }) {
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-charcoal/10 bg-white p-4">
      <span className="text-[12px] text-charcoal/50">Xem trước trên Google</span>
      <span className="truncate text-[13px] text-[#4d5156]">
        {site.domain} › {BLOG_PATH.slice(1)} › {slug || "…"}
      </span>
      <span className="text-[19px] leading-snug text-[#1a0dab]">{cut(title, 65)}</span>
      <span className="text-[14px] leading-snug text-[#4d5156]">{cut(description, 165) || "Chưa có mô tả."}</span>
    </div>
  );
}

export function PostForm({ initial }: { initial: FormValue & { id?: string } }) {
  const router = useRouter();
  const [trashing, startTrash] = useTransition();
  const { value: p, setValue, errors, status, pending, dirty, save, reset } = useSaver<FormValue>(initial);
  const set = <K extends keyof FormValue>(key: K, v: FormValue[K]) => setValue((prev) => ({ ...prev, [key]: v }));
  const isNew = !p.id;
  // Trạng thái đã LƯU (form không có ô đổi trạng thái — chỉ đổi qua nút Đăng bài / Gỡ về nháp).
  const isPublished = p.status === "published" && !isNew;

  async function submit(nextStatus: FormValue["status"]) {
    const res = await save((v) => savePostAction({ ...v, status: nextStatus }));
    if (res.ok && res.data) {
      reset({ ...p, status: nextStatus, id: res.data.id, slug: res.data.slug, publishedAt: res.data.publishedAt });
      if (isNew) router.replace(`/admin/cam-nang/${res.data.id}?moi=1`);
      else router.refresh();
    }
  }

  function onTrash() {
    if (!p.id || !confirm(`Chuyển bài "${p.title}" vào thùng rác?\nCó thể khôi phục trong 30 ngày.`)) return;
    startTrash(async () => {
      const res = await trashPostAction(p.id!);
      if (res.ok) router.push("/admin/cam-nang");
    });
  }

  const autoDescription = p.excerpt || plainText(p.content).replace(/\s+/g, " ").trim();
  const slugPreview = p.slug || slugify(p.title);

  return (
    <FormErrorsProvider errors={errors}>
      <div className="flex flex-col gap-4">
        <Section title="Thông tin bài viết">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_220px]">
            <Field label="Tiêu đề *" name="title" hint={<Counter value={p.title} max={160} />}>
              <TextInput value={p.title} onChange={(v) => set("title", v)} maxLength={160} placeholder="Ví dụ: 5 cách giữ hoa tươi lâu trong mùa nóng" />
            </Field>
            <Field label="Chuyên mục *" name="category">
              <Select<PostCategory> value={p.category} onChange={(v) => set("category", v)} options={CATEGORY_OPTIONS} />
            </Field>
            <Field
              label="Đoạn tóm tắt"
              name="excerpt"
              className="sm:col-span-2"
              hint={<>Hiện trên thẻ bài viết, 1–2 câu. Để trống thì tự lấy đầu bài. <Counter value={p.excerpt} max={300} /></>}
            >
              <TextArea value={p.excerpt} onChange={(v) => set("excerpt", v)} rows={2} maxLength={300} />
            </Field>
          </div>
        </Section>

        <Section title="Ảnh bìa" description="Ảnh ngang (tỉ lệ 16:9 đẹp nhất). Bắt buộc khi đăng bài.">
          <ImageField value={p.coverUrl} onChange={(v) => set("coverUrl", v)} folder="posts" name="coverUrl" aspect="aspect-[16/9]" />
          <Field label="Mô tả ảnh bìa" name="coverAlt" hint="Mô tả ngắn nội dung ảnh (cho Google và người khiếm thị). Để trống thì dùng tiêu đề.">
            <TextInput value={p.coverAlt} onChange={(v) => set("coverAlt", v)} maxLength={200} />
          </Field>
        </Section>

        <Section
          title="Nội dung"
          description="Dùng “Tiêu đề lớn/nhỏ” để chia mục — dễ đọc và tốt cho Google. Có thể dán bài từ Word/Google Docs (ảnh trong bài cần chèn lại bằng nút Chèn ảnh)."
        >
          <RichTextEditor value={initial.content} onChange={(doc) => set("content", doc)} name="content" />
        </Section>

        <Section title="SEO & chia sẻ" description="Không bắt buộc — để trống thì website tự lấy tiêu đề, tóm tắt và ảnh bìa.">
          <div className="grid grid-cols-1 gap-4">
            <Field label="Tiêu đề trên Google" name="seoTitle" hint={<>Nên dưới 60 ký tự. <Counter value={p.seoTitle} max={70} /></>}>
              <TextInput value={p.seoTitle} onChange={(v) => set("seoTitle", v)} maxLength={70} placeholder={p.title} />
            </Field>
            <Field label="Mô tả trên Google" name="seoDescription" hint={<>Nên 120–160 ký tự. <Counter value={p.seoDescription} max={170} /></>}>
              <TextArea value={p.seoDescription} onChange={(v) => set("seoDescription", v)} rows={3} maxLength={170} placeholder={autoDescription.slice(0, 160)} />
            </Field>
            <GooglePreview
              title={`${p.seoTitle || p.title || "Tiêu đề bài viết"} | ${site.name}`}
              slug={slugPreview}
              description={p.seoDescription || autoDescription}
            />
            <Field label="Ảnh khi chia sẻ lên Facebook / Zalo" name="ogImageUrl" hint="Để trống thì dùng ảnh bìa.">
              <ImageField value={p.ogImageUrl} onChange={(v) => set("ogImageUrl", v)} folder="posts" aspect="aspect-[1200/630]" />
              {p.ogImageUrl && (
                <button type="button" className="admin-btn admin-btn-ghost w-fit" onClick={() => set("ogImageUrl", "")}>
                  Bỏ ảnh, dùng ảnh bìa
                </button>
              )}
            </Field>
            <Field
              label="Đường dẫn (slug)"
              name="slug"
              hint={`Để trống để tự tạo từ tiêu đề: ${BLOG_PATH}/${slugPreview || "…"}. Đổi đường dẫn của bài đã đăng sẽ làm link cũ không vào được.`}
            >
              <TextInput value={p.slug} onChange={(v) => set("slug", v.toLowerCase())} maxLength={100} />
            </Field>
          </div>
        </Section>

        {isPublished && p.publishedAt && (
          <p className="admin-hint">Đăng lúc {dateFmt.format(new Date(p.publishedAt))}.</p>
        )}

        <SaveBar
          onSave={() => submit(isPublished ? "published" : "draft")}
          pending={pending}
          dirty={dirty}
          status={status}
          label={isPublished ? "Lưu thay đổi" : "Lưu nháp"}
          busy={trashing}
          extra={
            <>
              {isPublished ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  onClick={() => confirm("Gỡ bài khỏi website và chuyển về nháp?") && submit("draft")}
                >
                  <Undo2 className="size-4" /> Gỡ về nháp
                </button>
              ) : (
                <button type="button" className="admin-btn admin-btn-primary" onClick={() => submit("published")}>
                  <Send className="size-4" /> Đăng bài
                </button>
              )}
              {!isNew && (
                <a
                  href={isPublished ? `${BLOG_PATH}/${initial.slug}` : `/admin/xem-truoc/cam-nang/${p.id}`}
                  target="_blank"
                  rel="noopener"
                  className="admin-btn admin-btn-ghost"
                  title={dirty ? "Lưu trước để xem bản mới nhất" : undefined}
                >
                  <Eye className="size-4" /> {isPublished ? "Xem trên web" : "Xem trước"}
                </a>
              )}
              {!isNew && (
                <button type="button" className="admin-btn admin-btn-danger" onClick={onTrash} disabled={trashing} aria-busy={trashing}>
                  {trashing ? <Spinner /> : <Trash2 className="size-4" />} {trashing ? "Đang xóa…" : "Xóa"}
                </button>
              )}
            </>
          }
        />
      </div>
    </FormErrorsProvider>
  );
}
