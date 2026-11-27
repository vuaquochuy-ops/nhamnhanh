#!/bin/sh
# Kéo snapshot dữ liệu Nhẩm Nhanh mới nhất (chỉ đọc) về work/analytics/latest.sqlite của hub.
# Không in token/cấu hình. Dùng: sh .claude/skills/nham-nhanh-data/pull.sh [--keep]
#   --keep  giữ thêm một bản nén có mốc giờ trong work/analytics/archive/ (tốn dung lượng)
set -eu

HUB="$(cd "$(dirname "$0")/../../.." && pwd)"
OLD="/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh"
CONFIG="${NHAM_NHANH_ANALYTICS_CONFIG:-$OLD/.analytics.local.json}"
OUT="$HUB/work/analytics/latest.sqlite"

# Bản sao nguyên vẹn của công cụ kéo dữ liệu trong nhánh analytics-jobs.
# Server mới hỗ trợ xuất nền và tải tiếp; server cũ dùng đường tương thích.
SCRIPT="$(dirname "$0")/pull-analytics.py"
MIN_FREE_GB="${NHAM_NHANH_MIN_FREE_GB:-1}"

MODE="${1:-}"
case "$MODE" in
  --download-only|--materialize-local) ;;
  --keep|"") MODE="" ;;
  *) echo '{"ok":false,"error":"Tham số không được hỗ trợ."}'; exit 1 ;;
esac

if [ "$MODE" != "--materialize-local" ] && [ ! -f "$CONFIG" ]; then
  echo '{"ok": false, "error": "Chưa có file kết nối chỉ đọc. Huy cần tạo kết nối trong admin rồi import (xem SKILL.md)."}'
  exit 1
fi

# Kiểm tra sơ bộ. Python kiểm tra chính xác dung lượng nén + giải nén từ job, giữ dự phòng 128 MiB.
FREE_GB="$(df -g "$HUB" | awk 'NR==2 {print $4}')"
echo "{\"diskFreeGB\": $FREE_GB, \"minFreeGB\": $MIN_FREE_GB}"
if [ "$FREE_GB" -lt "$MIN_FREE_GB" ]; then
  echo '{"ok": false, "error": "Ổ đĩa còn quá ít chỗ trống để kéo an toàn. Dọn bớt rồi chạy lại.", "previousSnapshotUnchanged": true}'
  exit 1
fi

if [ -n "$MODE" ]; then
  python3 "$SCRIPT" --config "$CONFIG" --output "$OUT" --progress "$MODE"
else
  python3 "$SCRIPT" --config "$CONFIG" --output "$OUT" --progress
fi

if [ "${1:-}" = "--keep" ]; then
  mkdir -p "$HUB/work/analytics/archive"
  chmod 700 "$HUB/work/analytics/archive"
  STAMP="$(TZ=Asia/Ho_Chi_Minh date +%Y%m%d-%H%M%S)"
  gzip -c "$OUT" > "$HUB/work/analytics/archive/snapshot-$STAMP.sqlite.gz"
  chmod 600 "$HUB/work/analytics/archive/snapshot-$STAMP.sqlite.gz"
  echo "{\"archived\": \"work/analytics/archive/snapshot-$STAMP.sqlite.gz\"}"
fi

VIEW="$OUT"
if [ "$MODE" = "--download-only" ]; then VIEW="$OUT.gz"; fi
ls -lh "$VIEW" | awk '{print "{\"size\": \"" $5 "\"}"}'
