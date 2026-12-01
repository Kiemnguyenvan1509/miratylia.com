-- =============================================================================
-- THÊM KHÁCH HÀNG MỚI vào Supabase tự cài (mỗi khách = 1 user + 1 schema riêng)
--
-- Cách dùng: Supabase Studio → SQL Editor → dán toàn bộ file này
--   → sửa 2 dòng `ten` và `mat_khau` bên dưới → Run.
--
-- Quy ước tên: chữ thường không dấu, số, gạch dưới (vd: miratylia, hoa_lan_shop). Không dùng gạch ngang.
-- Mật khẩu: chỉ chữ và số, dài ≥ 24 ký tự (để dán vào DATABASE_URL không phải mã hóa).
--
-- Sau khi chạy, website của khách dùng:
--   DATABASE_URL=postgres://<ten>.<POOLER_TENANT_ID>:<mat_khau>@127.0.0.1:5432/postgres
-- =============================================================================
do $$
declare
  ten      text := 'miratylia';             -- ← SỬA: tên khách (dùng làm tên user và tên schema)
  mat_khau text := 'DOI_MAT_KHAU_O_DAY';    -- ← SỬA: mật khẩu riêng của khách
begin
  if ten !~ '^[a-z][a-z0-9_]{2,40}$' then
    raise exception 'Tên "%" không hợp lệ: chỉ dùng chữ thường, số, gạch dưới; bắt đầu bằng chữ.', ten;
  end if;
  if mat_khau = 'DOI_MAT_KHAU_O_DAY' or length(mat_khau) < 16 then
    raise exception 'Hãy đặt mật khẩu riêng, dài ít nhất 16 ký tự.';
  end if;
  if exists (select 1 from pg_roles where rolname = ten) then
    raise exception 'User "%" đã tồn tại. Chọn tên khác.', ten;
  end if;

  -- User đăng nhập của website khách, có giới hạn để một khách không làm chậm cả máy.
  -- 20 kết nối: website chạy (5) + lúc build (mỗi tiến trình build mở 1) vẫn đủ.
  execute format('create role %I login password %L connection limit 20', ten, mat_khau);
  execute format('alter role %I set search_path = %I', ten, ten);          -- mặc định làm việc trong schema riêng
  execute format('alter role %I set statement_timeout = %L', ten, '15s');  -- câu SQL quá 15 giây tự dừng
  execute format('alter role %I set idle_in_transaction_session_timeout = %L', ten, '60s');

  -- Cho tài khoản quản trị (người chạy file này) quyền trên user mới:
  -- cần để tạo schema thuộc user đó, và để Studio / script backup đọc được dữ liệu.
  execute format('grant %I to current_user', ten);

  -- Schema riêng, chủ sở hữu là user của khách.
  execute format('create schema %I authorization %I', ten, ten);

  -- Khách không được tạo gì trong schema public dùng chung.
  execute format('revoke create on schema public from %I', ten);

  raise notice 'Đã tạo user + schema "%". Nhớ lưu mật khẩu vào .env của website khách.', ten;
end $$;

-- Kiểm tra: danh sách khách (schema có tên trùng user sở hữu)
select n.nspname as schema_khach, r.rolconnlimit as gioi_han_ket_noi
from pg_namespace n
join pg_roles r on r.oid = n.nspowner and r.rolname = n.nspname
where n.nspname not in ('pgbouncer')   -- schema hệ thống của Supabase
order by 1;
