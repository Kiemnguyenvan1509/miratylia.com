#!/usr/bin/env bash
# Backup hằng tuần: database + ảnh upload. Giữ 4 bản gần nhất.
# Cron (chạy 3h sáng Chủ nhật, user deploy):
#   0 3 * * 0  /www/wwwroot/miratylia/web/deploy/backup.sh >> /var/log/miratylia-backup.log 2>&1
# Nên chép thêm thư mục BACKUP_DIR ra ngoài VPS (Google Drive bằng rclone...) để phòng VPS hỏng.
set -euo pipefail

APP_DIR="${APP_DIR:-/www/wwwroot/miratylia/web}"
UPLOAD_DIR="${UPLOAD_DIR:-/www/wwwroot/miratylia/uploads}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/miratylia}"
KEEP="${KEEP:-4}"
STAMP="$(date +%Y-%m-%d_%H%M)"

# Lấy DATABASE_URL từ .env của ứng dụng nếu chưa có trong môi trường.
if [[ -z "${DATABASE_URL:-}" && -f "$APP_DIR/.env" ]]; then
  DATABASE_URL="$(grep -E '^DATABASE_URL=' "$APP_DIR/.env" | head -1 | cut -d= -f2-)"
fi
: "${DATABASE_URL:?Thiếu DATABASE_URL}"

mkdir -p "$BACKUP_DIR"
umask 077

# -Fc: định dạng nén, khôi phục bằng: pg_restore --clean --if-exists -d "$DATABASE_URL" <file>.dump
pg_dump --format=custom --no-owner "$DATABASE_URL" > "$BACKUP_DIR/db_$STAMP.dump"
if [[ -d "$UPLOAD_DIR" ]]; then
  tar -czf "$BACKUP_DIR/uploads_$STAMP.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
fi

# Xóa bản cũ, chỉ giữ $KEEP bản mới nhất của mỗi loại.
for prefix in db_ uploads_; do
  ls -1t "$BACKUP_DIR"/${prefix}* 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f
done

echo "[$STAMP] Backup xong: $(ls -1 "$BACKUP_DIR" | wc -l) file trong $BACKUP_DIR"
