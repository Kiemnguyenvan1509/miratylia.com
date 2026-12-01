-- Tự đăng xuất admin khi không hoạt động: ghi lại lần hoạt động cuối của mỗi phiên.
-- Server hủy phiên nếu last_seen_at quá thời gian chờ (xem IDLE_MINUTES trong src/lib/admin/session.ts).
alter table admin_sessions add column last_seen_at timestamptz not null default now();
