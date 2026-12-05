-- Trang Cẩm nang: bài viết do admin soạn.
-- - content: nội dung trình soạn thảo (Tiptap JSON) — website tự dựng HTML an toàn khi hiển thị.
-- - Trạng thái: draft (nháp, khách không thấy) / published (đã đăng).
-- - Thùng rác: deleted_at (giữ 30 ngày như sản phẩm). Bài trong thùng rác không giữ slug.

create table posts (
  id              text primary key default gen_random_uuid()::text,
  title           text not null,
  slug            text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category        text not null constraint posts_category_check
                    check (category in ('nuoc-hoa', 'hoa-tuoi', 'hoa-sap', 'qua-tang')),
  excerpt         text not null default '',
  cover_url       text,
  cover_alt       text not null default '',
  content         jsonb not null default '{"type": "doc", "content": []}'::jsonb
                    check (jsonb_typeof(content) = 'object'),
  status          text not null default 'draft' check (status in ('draft', 'published')),
  published_at    timestamptz,
  seo_title       text not null default '',
  seo_description text not null default '',
  og_image_url    text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz
);

create unique index posts_slug_active_key on posts (slug) where deleted_at is null;
create index posts_published_idx on posts (published_at desc) where status = 'published' and deleted_at is null;
create index posts_deleted_idx on posts (deleted_at) where deleted_at is not null;

create trigger posts_updated_at before update on posts for each row execute function set_updated_at();
