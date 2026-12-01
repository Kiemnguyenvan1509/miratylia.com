-- Mốc C: trang quản trị (CMS).
-- - Tài khoản admin, phiên đăng nhập, chống dò mật khẩu
-- - Sản phẩm: trạng thái bán hàng, ẩn giá riêng, thùng rác (xóa mềm 30 ngày)
-- Nội dung trang (trang chủ, về chúng tôi, danh mục, liên hệ, chính sách...) lưu trong bảng `settings` (key → JSON).

-- ---------------------------------------------------------------------------
-- Admin
-- ---------------------------------------------------------------------------
create table admin_users (
  id            text primary key default gen_random_uuid()::text,
  email         text not null unique check (email = lower(email)),
  password_hash text not null,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

-- Chỉ lưu mã băm SHA-256 của token phiên (token thật nằm trong cookie httpOnly của trình duyệt).
create table admin_sessions (
  token_hash text primary key,
  user_id    text not null references admin_users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index admin_sessions_expires_idx on admin_sessions (expires_at);

-- Đếm số lần đăng nhập sai theo email: sai 5 lần → khóa 15 phút.
create table admin_login_attempts (
  email         text primary key,
  failed_count  integer not null default 0,
  locked_until  timestamptz,
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sản phẩm
-- ---------------------------------------------------------------------------
alter table products
  add column stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'preorder', 'out_of_stock')),
  add column hide_price boolean not null default false,
  add column deleted_at timestamptz;

-- Sản phẩm trong thùng rác không được giữ slug: cho phép tạo sản phẩm mới trùng slug.
alter table products drop constraint products_slug_key;
create unique index products_slug_active_key on products (slug) where deleted_at is null;

drop index products_category_idx;
create index products_category_idx on products (category_id, sort_order) where is_visible and deleted_at is null;
create index products_deleted_idx on products (deleted_at) where deleted_at is not null;
