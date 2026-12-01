# Supabase tự cài — nhiều khách, mỗi khách một schema

Một bộ Supabase (Docker) trên VPS dùng chung cho mọi website khách. Mỗi khách có:
- **1 user PostgreSQL riêng** (chỉ đọc/ghi được schema của mình, tối đa 20 kết nối, câu SQL quá 15 giây tự dừng)
- **1 schema riêng** cùng tên (chứa toàn bộ bảng của website khách)

Bạn xem/sửa dữ liệu mọi khách trong **Supabase Studio → Table Editor → chọn schema**. Khách KHÔNG được vào Studio
(Studio thấy dữ liệu của tất cả khách) — chủ shop dùng trang admin của website.

Website kết nối thẳng PostgreSQL từ phía server (thư viện `pg`). Không dùng Supabase API / supabase-js / anon key /
service_role key trong website khách, không thêm schema khách vào `PGRST_DB_SCHEMAS`.

## Bộ Supabase dùng chung (tách riêng khỏi bộ của website thang máy)

Tạo một lần bằng [`setup-shared-instance.sh`](setup-shared-instance.sh) (chạy bằng root trên VPS):

| | Bộ thang máy (giữ nguyên) | Bộ dùng chung cho khách |
|---|---|---|
| Thư mục | (đã có sẵn) | `/opt/supabase-shared` |
| Container | `supabase-*` | `sbshared-*` |
| Studio | `api.thangmayducquangvt.com` | `127.0.0.1:8100` (SSH tunnel hoặc tên miền riêng) |
| Postgres cho website | cổng 5432 | `127.0.0.1:5442`, tenant `sbshared` |

Mật khẩu Studio, mật khẩu Postgres: `/opt/supabase-shared/THONG_TIN_TRUY_CAP.txt` (chỉ root đọc được).

Mở Studio từ máy tính (không cần tên miền, không mở cổng ra Internet):
`ssh -L 8100:127.0.0.1:8100 root@<IP_VPS>` → trình duyệt mở `http://localhost:8100`.

## Thêm một khách mới

1. **Studio → SQL Editor** → dán [`new-client.sql`](new-client.sql) → sửa `ten` và `mat_khau` → **Run**.
2. File `.env` của website khách:
   ```
   DATABASE_URL=postgres://<ten>.sbshared:<mat_khau>@127.0.0.1:5442/postgres
   ```
3. Trong thư mục website: `npm run db:migrate && npm run db:seed && npm run build && pm2 reload <tên_app>`
4. Studio → Table Editor → ô chọn schema → `<ten>` để xem bảng.

Studio có thể cảnh báo "RLS disabled" — không sao, vì schema khách không mở ra API công khai.

## Backup

[`backup-schemas.sh`](backup-schemas.sh) backup từng khách thành file riêng (`/var/backups/supabase/<ten>/`), giữ 4 bản.

```bash
crontab -e
# 0 3 * * 0  bash /www/wwwroot/miratylia/web/deploy/supabase/backup-schemas.sh >> /root/backup-schemas.log 2>&1
```

Mặc định đọc `/opt/supabase-shared/.env` và container `sbshared-db` (bộ dùng chung). Khác thì thêm `SUPABASE_ENV=...` / `DB_CONTAINER=...` trước lệnh `bash`.

## Xóa một khách (KHÔNG khôi phục được — backup trước)

```sql
drop schema <ten> cascade;
drop role <ten>;
```

## Giới hạn cần nhớ

- Mọi khách chung CPU/RAM/ổ đĩa: Supabase ~1,5–2GB RAM + mỗi website Next.js ~150–300MB. VPS 4GB ≈ 10 khách nhỏ.
- Supabase/VPS gặp sự cố → mọi website cùng ngừng. Backup trước khi nâng cấp Supabase.
- Auth và Storage của Supabase dùng chung → website cần tài khoản người dùng nên dùng Supabase riêng.
- Tên khách: chữ thường không dấu, số, gạch dưới (`hoa_lan_shop`), không dùng gạch ngang.
