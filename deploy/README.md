# Triển khai lên VPS (Next.js + PostgreSQL cùng một máy)

Mô hình: **Nginx** (cổng 80/443, SSL) → **Next.js** chạy bằng PM2 (127.0.0.1:3100) → **PostgreSQL của Supabase tự cài** (bộ dùng chung `/opt/supabase-shared`, qua Supavisor 127.0.0.1:5442, schema riêng `miratylia`).

> **Database:** dùng chung một Supabase cho nhiều khách, mỗi khách một user + schema riêng. Cách tạo, backup, giới hạn: [`supabase/README.md`](supabase/README.md). Mục 1–2 bên dưới chỉ dùng khi muốn cài PostgreSQL riêng không qua Supabase.
Ảnh admin upload lưu ở `/www/wwwroot/miratylia/uploads`, Nginx phục vụ trực tiếp tại `/uploads/`.

Cấu hình khuyến nghị: Ubuntu 24.04 LTS, 2 vCPU, 2–4GB RAM, 40GB SSD (Postgres + Next.js cùng máy).

## 1. Cài phần mềm (một lần)

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx postgresql postgresql-contrib git ufw
# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm install -g pm2

# Firewall: chỉ mở SSH + web. Postgres KHÔNG mở ra ngoài.
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

## 2. Tạo database

```bash
sudo -u postgres psql <<'SQL'
create user mira with password 'ĐỔI_MẬT_KHẨU_MẠNH';
create database miratylia owner mira encoding 'UTF8';
SQL
```

Postgres trên Ubuntu mặc định chỉ nghe `localhost` — giữ nguyên. Nếu cần xem dữ liệu từ máy mình, dùng SSH tunnel:
`ssh -L 5433:127.0.0.1:5432 user@IP_VPS` rồi kết nối `localhost:5433` bằng DBeaver/pgAdmin.

## 3. Lấy code, cấu hình, build

```bash
sudo mkdir -p /www/wwwroot/miratylia/uploads && sudo chown -R $USER /www/wwwroot/miratylia
cd /www/wwwroot/miratylia && git clone <repo> . && cd web
cp .env.example .env && nano .env           # DATABASE_URL=postgres://mira:<mật_khẩu>@127.0.0.1:5433/miratylia
chmod 600 .env
npm ci
npm run db:migrate                          # tạo bảng
npm run db:seed                             # nạp dữ liệu mẫu (chỉ lần đầu, bỏ qua nếu đã có sản phẩm)
npm run build                               # LƯU Ý: build cần kết nối được database (trang được dựng sẵn từ dữ liệu)
pm2 start deploy/ecosystem.config.cjs && pm2 save && pm2 startup   # làm theo lệnh pm2 in ra để tự chạy khi reboot
```

## 4. Nginx + SSL

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/miratylia
sudo ln -s /etc/nginx/sites-available/miratylia /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
# Khi domain đã trỏ bản ghi A về IP VPS:
sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d miritalya.com -d www.miritalya.com
```

## 5. Backup hằng tuần

- Database (mọi khách): `supabase/backup-schemas.sh` — xem [`supabase/README.md`](supabase/README.md).
- Ảnh upload của website này: `deploy/backup.sh`.

```bash
crontab -e
# 30 3 * * 0  bash /www/wwwroot/miratylia/web/deploy/backup.sh >> /root/miratylia-backup.log 2>&1
```

Nên đồng bộ `/var/backups/` ra ngoài VPS (ví dụ `rclone` lên Google Drive).

## Cập nhật code (deploy lại)

```bash
cd /www/wwwroot/miratylia && git pull && cd web
npm ci && npm run db:migrate && npm run build && pm2 reload miratylia
```

## Ghi chú

- Dữ liệu sản phẩm được cache trong bộ nhớ của Next.js (tối đa 1 giờ). Admin sửa qua trang quản trị (mốc C) thì website đổi ngay; sửa thẳng trong database thì chờ tối đa 1 giờ hoặc chạy `pm2 reload miratylia`.
- Chỉ chạy **1 tiến trình** Next.js (cache nằm trong bộ nhớ tiến trình).
- Không dùng `npm run db:seed -- --reset` trên VPS: lệnh này xóa toàn bộ sản phẩm.
