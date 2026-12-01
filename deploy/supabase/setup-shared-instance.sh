#!/usr/bin/env bash
# =============================================================================
# Tạo một bộ Supabase tự cài THỨ HAI trên VPS, tách riêng khỏi bộ đang chạy (website thang máy).
# Bộ mới dùng chung cho nhiều khách: mỗi khách 1 user + 1 schema (new-client.sql).
#
#   bash setup-shared-instance.sh
#
# Mặc định:
#   thư mục      /opt/supabase-shared
#   tên project  sbshared   (container: sbshared-db, sbshared-studio...)
#   cổng         Studio/API 127.0.0.1:8100 · Postgres (Supavisor) 127.0.0.1:5442 · transaction pool 127.0.0.1:6643
# Mọi cổng chỉ mở cho 127.0.0.1 (không ra Internet). Xem Studio bằng SSH tunnel hoặc tên miền + Nginx.
# Đổi mặc định bằng biến môi trường, ví dụ:  DIR=/opt/sb2 NAME=sb2 KONG_HTTP_PORT=8200 bash setup-shared-instance.sh
# =============================================================================
set -euo pipefail

DIR="${DIR:-/opt/supabase-shared}"
NAME="${NAME:-sbshared}"
KONG_HTTP_PORT="${KONG_HTTP_PORT:-8100}"
KONG_HTTPS_PORT="${KONG_HTTPS_PORT:-8543}"
POSTGRES_PORT="${POSTGRES_PORT:-5442}"
POOLER_TX_PORT="${POOLER_TX_PORT:-6643}"
ANALYTICS_PORT="${ANALYTICS_PORT:-4100}"
PUBLIC_URL="${PUBLIC_URL:-http://localhost:$KONG_HTTP_PORT}"   # đổi thành https://<tên miền> nếu mở Studio qua tên miền

die() { echo "LỖI: $*" >&2; exit 1; }

# ---- Kiểm tra trước ----------------------------------------------------------
[[ $EUID -eq 0 ]] || die "Chạy bằng root."
command -v docker >/dev/null || die "Chưa có docker."
docker compose version >/dev/null 2>&1 || die "Chưa có docker compose v2."
command -v git >/dev/null && command -v openssl >/dev/null || die "Cần git và openssl."
[[ -e "$DIR" ]] && die "$DIR đã tồn tại. Xóa đi hoặc đặt DIR=<thư mục khác>."
docker ps -a --format '{{.Names}}' | grep -q "^$NAME-" && die "Đã có container tên $NAME-*. Đặt NAME=<tên khác>."
for p in "$KONG_HTTP_PORT" "$KONG_HTTPS_PORT" "$POSTGRES_PORT" "$POOLER_TX_PORT" "$ANALYTICS_PORT"; do
  ss -ltn | awk '{print $4}' | grep -qE "[:.]$p$" && die "Cổng $p đang bị dùng. Đổi cổng bằng biến môi trường."
done
avail_mb=$(free -m | awk '/^Mem:/ {print $7}')
if (( avail_mb < 2000 )); then
  echo "CẢNH BÁO: RAM còn trống ${avail_mb}MB. Một bộ Supabase cần ~1,5–2GB. Nên thêm swap hoặc nâng VPS."
  read -r -p "Vẫn tiếp tục? (gõ yes): " ok; [[ "$ok" == "yes" ]] || exit 1
fi

# ---- Lấy mã nguồn docker chính thức của Supabase ------------------------------
tmp=$(mktemp -d)
git clone --depth 1 https://github.com/supabase/supabase "$tmp/supabase" >/dev/null
mkdir -p "$DIR"
cp -r "$tmp/supabase/docker/." "$DIR/"
rm -rf "$tmp"
cd "$DIR"
cp .env.example .env

# ---- Sinh mật khẩu / khóa mới (KHÔNG dùng chung với bộ thang máy) ---------------
rand() { openssl rand -hex "$1"; }
b64url() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
jwt() { # jwt <role> <secret>
  local now exp header payload sig
  now=$(date +%s); exp=$((now + 5 * 365 * 24 * 3600))
  header=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
  payload=$(printf '{"role":"%s","iss":"supabase","iat":%s,"exp":%s}' "$1" "$now" "$exp" | b64url)
  sig=$(printf '%s.%s' "$header" "$payload" | openssl dgst -sha256 -hmac "$2" -binary | b64url)
  printf '%s.%s.%s' "$header" "$payload" "$sig"
}
setenv() { # chỉ ghi biến có trong .env.example; biến thiếu thì thêm vào cuối
  if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}

JWT_SECRET=$(rand 32)
POSTGRES_PASSWORD=$(rand 20)
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD=$(rand 16)
POOLER_TENANT_ID="$NAME"

setenv POSTGRES_PASSWORD "$POSTGRES_PASSWORD"
setenv JWT_SECRET "$JWT_SECRET"
setenv ANON_KEY "$(jwt anon "$JWT_SECRET")"
setenv SERVICE_ROLE_KEY "$(jwt service_role "$JWT_SECRET")"
setenv DASHBOARD_USERNAME "$DASHBOARD_USERNAME"
setenv DASHBOARD_PASSWORD "$DASHBOARD_PASSWORD"
setenv SECRET_KEY_BASE "$(rand 32)"
setenv VAULT_ENC_KEY "$(rand 16)"
grep -q '^PG_META_CRYPTO_KEY=' .env && setenv PG_META_CRYPTO_KEY "$(rand 16)"
grep -q '^LOGFLARE_PUBLIC_ACCESS_TOKEN=' .env && setenv LOGFLARE_PUBLIC_ACCESS_TOKEN "$(rand 24)"
grep -q '^LOGFLARE_PRIVATE_ACCESS_TOKEN=' .env && setenv LOGFLARE_PRIVATE_ACCESS_TOKEN "$(rand 24)"
grep -q '^LOGFLARE_API_KEY=' .env && setenv LOGFLARE_API_KEY "$(rand 24)"
setenv POOLER_TENANT_ID "$POOLER_TENANT_ID"
# Cổng KHÔNG đổi trong .env (các dịch vụ dùng chúng bên trong container) — chỉ đổi cổng phía VPS ở bước dưới.
setenv SUPABASE_PUBLIC_URL "$PUBLIC_URL"
setenv API_EXTERNAL_URL "$PUBLIC_URL"
setenv SITE_URL "$PUBLIC_URL"
setenv STUDIO_DEFAULT_PROJECT "Shared Clients"
chmod 600 .env

# ---- Đổi tên project + container để không đụng bộ Supabase đang chạy -------------
services='studio|kong|envoy|auth|rest|realtime|storage|imgproxy|meta|edge-functions|functions|analytics|db|vector|pooler'
sed -i -E "s/^name: supabase\s*$/name: $NAME/" docker-compose.yml
grep -q "^name: $NAME" docker-compose.yml || sed -i "1i name: $NAME" docker-compose.yml
for f in docker-compose.yml volumes/logs/vector.yml volumes/api/kong.yml; do
  [[ -f "$f" ]] || continue
  sed -i -E "s/realtime-dev\.supabase-realtime/realtime-dev.$NAME-realtime/g; s/\bsupabase-($services)\b/$NAME-\1/g" "$f"
done

# ---- Chỉ mở cổng cho 127.0.0.1 ---------------------------------------------------
bind_port() { # bind_port <biến cổng trong compose> <cổng trên VPS>
  # Khớp cả dạng ${VAR}: và dạng có giá trị mặc định lồng nhau ${VAR:-${VAR2:-8000}}:
  sed -i -E "s/^(\s*-\s*\"?)\\\$\{$1([:-][^}]*)?\}\}?:/\1127.0.0.1:$2:/" docker-compose.yml
}
bind_port API_GW_HTTP_PORT "$KONG_HTTP_PORT"   # bản mới: Envoy thay Kong
bind_port KONG_HTTP_PORT "$KONG_HTTP_PORT"     # bản cũ
bind_port KONG_HTTPS_PORT "$KONG_HTTPS_PORT"
bind_port POSTGRES_PORT "$POSTGRES_PORT"
bind_port POOLER_PROXY_PORT_TRANSACTION "$POOLER_TX_PORT"
sed -i -E "s/^(\s*-\s*\"?)4000:4000/\1127.0.0.1:$ANALYTICS_PORT:4000/" docker-compose.yml

echo "==> Các cổng sẽ mở trên VPS:"
cfg=$(docker compose config)
echo "$cfg" | grep -E '^\s+(host_ip|published):' | paste - - | sed 's/^/    /'
total=$(echo "$cfg" | grep -cE '^\s+published:' || true)
local_only=$(echo "$cfg" | grep -cE '^\s+host_ip: 127\.0\.0\.1' || true)
(( total == local_only )) || die "Có $((total - local_only)) cổng mở ra ngoài Internet — kiểm tra $DIR/docker-compose.yml (phần ports)."

# ---- Khởi động ------------------------------------------------------------------
docker compose pull
docker compose up -d

cat > "$DIR/THONG_TIN_TRUY_CAP.txt" <<EOF
Supabase dùng chung cho khách — $(date '+%F %T')
Thư mục:             $DIR
Studio:              $PUBLIC_URL   (user: $DASHBOARD_USERNAME / mật khẩu: $DASHBOARD_PASSWORD)
Postgres superuser:  postgres / $POSTGRES_PASSWORD
POOLER_TENANT_ID:    $POOLER_TENANT_ID
DATABASE_URL khách:  postgres://<ten_khach>.$POOLER_TENANT_ID:<mat_khau_khach>@127.0.0.1:$POSTGRES_PORT/postgres
EOF
chmod 600 "$DIR/THONG_TIN_TRUY_CAP.txt"

echo
echo "==> Xong. Thông tin đăng nhập lưu tại: $DIR/THONG_TIN_TRUY_CAP.txt (chỉ root đọc được)."
echo "    Chờ 1–2 phút cho các container khỏe hẳn:  cd $DIR && docker compose ps"
