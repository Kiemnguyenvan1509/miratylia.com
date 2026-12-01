-- Mira Tylia — cấu trúc database ban đầu (PostgreSQL 14+, tự cài trên VPS).
-- Khớp thiết kế ở QUY_TRINH_DU_AN.md (giai đoạn 6) và kiểu trong src/types/catalog.ts.
-- Chạy bằng: npm run db:migrate  (mỗi file migration chỉ chạy một lần, có ghi lại trong bảng schema_migrations)

-- Tự cập nhật cột updated_at mỗi khi sửa dòng.
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Danh mục: cố định 3 nhóm (nước hoa / hoa tươi / hoa sáp). Màu sắc nằm trong src/config/site.ts.
-- ---------------------------------------------------------------------------
create table categories (
  id          text primary key default gen_random_uuid()::text,
  slug        text not null unique check (slug in ('nuoc-hoa', 'hoa-tuoi', 'hoa-sap')),
  name        text not null,
  description text not null default '',
  image_url   text,
  sort_order  integer not null default 0,
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sản phẩm. Thuộc tính riêng theo nhóm lưu ở `attributes` (JSONB) nên thêm thuộc tính mới không cần sửa bảng.
-- id dạng text: sản phẩm mới tự sinh UUID, dữ liệu mẫu giữ id cũ (p01, p02...).
-- ---------------------------------------------------------------------------
create table products (
  id                text primary key default gen_random_uuid()::text,
  category_id       text not null references categories (id) on update cascade on delete restrict,
  name              text not null,
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand             text,
  short_description text not null default '',
  description       text not null default '',
  attributes        jsonb not null default '{}'::jsonb check (jsonb_typeof(attributes) = 'object'),
  is_featured       boolean not null default false,
  is_visible        boolean not null default true,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index products_category_idx on products (category_id, sort_order) where is_visible;

-- Phiên bản giá (30ml / 50ml / Size M...). Giá tính bằng VND, số nguyên.
create table product_variants (
  id         text primary key default gen_random_uuid()::text,
  product_id text not null references products (id) on delete cascade,
  name       text not null,
  price      integer not null check (price >= 0),
  is_default boolean not null default false,
  sort_order integer not null default 0
);
create index product_variants_product_idx on product_variants (product_id, sort_order);
-- Mỗi sản phẩm có tối đa 1 phiên bản mặc định.
create unique index product_variants_one_default on product_variants (product_id) where is_default;

-- Ảnh sản phẩm (nhiều góc). url là đường dẫn tương đối (/uploads/...) hoặc URL đầy đủ.
create table product_images (
  id         text primary key default gen_random_uuid()::text,
  product_id text not null references products (id) on delete cascade,
  url        text not null,
  alt        text not null default '',
  sort_order integer not null default 0
);
create index product_images_product_idx on product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- Bộ sưu tập: admin tự chọn sản phẩm từ cả 3 nhóm.
-- ---------------------------------------------------------------------------
create table collections (
  id          text primary key default gen_random_uuid()::text,
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  eyebrow     text,
  description text not null default '',
  image_url   text not null,
  highlights  text[] not null default '{}',
  is_visible  boolean not null default true,
  sort_order  integer not null default 0,
  updated_at  timestamptz not null default now()
);

create table collection_products (
  collection_id text not null references collections (id) on delete cascade,
  product_id    text not null references products (id) on delete cascade,
  sort_order    integer not null default 0,
  primary key (collection_id, product_id)
);
create index collection_products_product_idx on collection_products (product_id);

-- ---------------------------------------------------------------------------
-- Banner: placement = 'hero' hoặc slug danh mục.
-- ---------------------------------------------------------------------------
create table banners (
  id         text primary key default gen_random_uuid()::text,
  placement  text not null check (placement in ('hero', 'nuoc-hoa', 'hoa-tuoi', 'hoa-sap')),
  image_url  text not null,
  title      text not null default '',
  cta_label  text,
  cta_href   text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cài đặt website dạng key → value (JSON): zalo, hotline, địa chỉ, chính sách, bật/tắt giá...
-- Dạng key/value để thêm cài đặt mới không cần sửa bảng.
-- ---------------------------------------------------------------------------
create table settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger categories_updated_at  before update on categories  for each row execute function set_updated_at();
create trigger products_updated_at    before update on products    for each row execute function set_updated_at();
create trigger collections_updated_at before update on collections for each row execute function set_updated_at();
create trigger banners_updated_at     before update on banners     for each row execute function set_updated_at();
create trigger settings_updated_at    before update on settings    for each row execute function set_updated_at();
