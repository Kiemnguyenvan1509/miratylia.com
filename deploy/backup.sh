#!/usr/bin/env bash
# Backup hằng tuần ẢNH UPLOAD của website Mira Tylia. Giữ 4 bản gần nhất.
# Database được backup chung cho mọi khách bằng deploy/supabase/backup-schemas.sh.
#
# Cron (3h30 sáng Chủ nhật):
#   30 3 * * 0  bash /www/wwwroot/miratylia/web/deploy/backup.sh >> /root/miratylia-backup.log 2>&1
set -euo pipefail

UPLOAD_DIR="${UPLOAD_DIR:-/www/wwwroot/miratylia/uploads}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/miratylia}"
KEEP="${KEEP:-4}"
STAMP="$(date +%Y-%m-%d_%H%M)"

[[ -d "$UPLOAD_DIR" ]] || { echo "[$STAMP] Chưa có thư mục $UPLOAD_DIR, bỏ qua."; exit 0; }
mkdir -p "$BACKUP_DIR"
umask 077

tar -czf "$BACKUP_DIR/uploads_$STAMP.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
ls -1t "$BACKUP_DIR"/uploads_* 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f

echo "[$STAMP] Backup ảnh xong → $BACKUP_DIR"
