#!/bin/sh
# Kiểm nhanh sau khi bật chuyển nhà (không cần quyền admin, không ghi dữ liệu).
R=https://nham-nhanh-giai-doan-1-production.up.railway.app
echo "== Server production"; curl -s --max-time 10 $R/health | python3 -c "import json,sys;d=json.load(sys.stdin);print('ready',d['database'].get('ready'),'writable',d['database'].get('writable'),'error',d['database'].get('error'))" 2>/dev/null || echo "CHUA KHOE (502?)"
echo "== Cờ chuyển nhà trên domain cũ (mong đợi on: true)"; curl -s https://nham-nhanh.vercel.app/ | grep -o "'nham-nhanh.vercel.app': { to: 'https://nhamnhanh.com', on: [a-z]*"
echo "== Hai domain"; for h in nham-nhanh.vercel.app nhamnhanh.com; do curl -s -o /dev/null -w "$h home %{http_code} " https://$h/; curl -s -o /dev/null -w "api %{http_code} %{time_total}s\n" https://$h/api/me; done
echo "== Bundle (hai domain phải giống nhau)"; for h in nham-nhanh.vercel.app nhamnhanh.com; do curl -s https://$h/ | grep -o '/_expo/static/js/web/index-[a-f0-9]*' ; done
