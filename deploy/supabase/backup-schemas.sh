#!/usr/bin/env bash
# Backup database của TẤT CẢ khách trên Supabase tự cài: mỗi khách (schema) một file riêng.
# Khách = schema có tên trùng với user sở hữu nó (tạo bằng new-client.sql).
# Giữ $KEEP bản gần nhất cho mỗi khách.
#
# Cron (3h sáng Chủ nhật):
#   0 3 * * 0  bash /www/wwwroot/miratylia/web/deploy/supabase/backup-schemas.sh >> /root/backup-schemas.log 2>&1
#
# Khôi phục 1 khách (không ảnh hưởng khách khác):
#   docker exec -i -e PGPASSWORD=<POSTGRES_PASSWORD> sbshared-db \
#     pg_restore -h 127.0.0.1 -U supabase_admin -d postgres --clean --if-exists < <file>.dump
set -euo pipefail

SUPABASE_ENV="${SUPABASE_ENV:-/opt/supabase-shared/.env}"   # .env của bộ Supabase dùng chung (setup-shared-instance.sh)
DB_CONTAINER="${DB_CONTAINER:-sbshared-db}"                  # xem bằng: docker ps --format '{{.Names}}'
BACKUP_DIR="${BACKUP_DIR:-/var/backups/supabase}"
KEEP="${KEEP:-4}"
STAMP="$(date +%Y-%m-%d_%H%M)"

[[ -f "$SUPABASE_ENV" ]] || { echo "Không thấy $SUPABASE_ENV — đặt biến SUPABASE_ENV=<đường dẫn .env của Supabase>"; exit 1; }
PGPASSWORD="$(grep -E '^POSTGRES_PASSWORD=' "$SUPABASE_ENV" | head -1 | cut -d= -f2-)"
[[ -n "$PGPASSWORD" ]] || { echo "Không đọc được POSTGRES_PASSWORD trong $SUPABASE_ENV"; exit 1; }

psql_admin() {
  docker exec -i -e PGPASSWORD="$PGPASSWORD" "$DB_CONTAINER" \
    psql -h 127.0.0.1 -U supabase_admin -d postgres -At "$@"
}

mkdir -p "$BACKUP_DIR"
umask 077

schemas="$(psql_admin -c "select n.nspname from pg_namespace n join pg_roles r on r.oid = n.nspowner and r.rolname = n.nspname where n.nspname not in ('pgbouncer') order by 1")"
[[ -n "$schemas" ]] || { echo "[$STAMP] Không có schema khách nào."; exit 0; }

for s in $schemas; do
  mkdir -p "$BACKUP_DIR/$s"
  docker exec -e PGPASSWORD="$PGPASSWORD" "$DB_CONTAINER" \
    pg_dump -h 127.0.0.1 -U supabase_admin -d postgres --schema="$s" --format=custom \
    > "$BACKUP_DIR/$s/${s}_$STAMP.dump"
  ls -1t "$BACKUP_DIR/$s"/*.dump | tail -n +$((KEEP + 1)) | xargs -r rm -f
  echo "[$STAMP] $s: $(du -h "$BACKUP_DIR/$s/${s}_$STAMP.dump" | cut -f1)"
done

# Danh sách user (không kèm mật khẩu — mật khẩu nằm trong .env của từng website).
docker exec -e PGPASSWORD="$PGPASSWORD" "$DB_CONTAINER" \
  pg_dumpall -h 127.0.0.1 -U supabase_admin --roles-only --no-role-passwords > "$BACKUP_DIR/roles_$STAMP.sql"
ls -1t "$BACKUP_DIR"/roles_*.sql | tail -n +$((KEEP + 1)) | xargs -r rm -f

echo "[$STAMP] Backup xong → $BACKUP_DIR. Nên đồng bộ thư mục này ra ngoài VPS (rclone → Google Drive)."
