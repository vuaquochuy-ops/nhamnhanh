"""Phân tích chuyển nhà domain sau khi bật (09/11/2026). Chỉ đọc snapshot, chỉ in số tổng hợp.

Chạy: python3 outputs/domain-migration-2026-11-06/go-live/analyze_moves.py
Đơn vị: thiết bị (visitor) trừ khi ghi "lượt"/"vé". Loại máy thử: work/analytics/qa-test-identities.txt + research_flags.is_test.
"""
import json, re, sqlite3, statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DB = ROOT / 'work/analytics/latest.sqlite'
FLIP = 1794159243000          # 09/11 00:34:03 VN: bật chuyển nhà
DIRECT = 1794166120000        # 09/11 02:28:40 VN: bản gửi thẳng 9cef9f3 chạy
OLD = 'nham-nhanh.vercel.app'

db = sqlite3.connect(DB.as_uri() + '?mode=ro', uri=True)
qa = set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT / 'work/analytics/qa-test-identities.txt').read_text()))
try:
    qa |= {r[0] for r in db.execute("SELECT identity FROM research_flags WHERE is_test=1")}
except sqlite3.Error:
    pass
snap = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
print('snapshotAt', snap.get('snapshotAt'), 'lastReceivedAt', snap.get('lastReceivedAt'))

ev = [dict(v=v, t=t, a=json.loads(d).get('moveAction'), k=json.loads(d).get('moveKind'), r=json.loads(d).get('reason'),
           res=json.loads(d).get('moveResult'), ms=json.loads(d).get('moveElapsedMs'), lc=json.loads(d).get('loginCarried'), dev=dv)
      for v, t, d, dv in db.execute("SELECT visitor, occurred, data, device FROM research_events WHERE type='domain_move' AND occurred>=?", (FLIP,))
      if v not in qa]
tk = [dict(v=v, c=c, r=r, b=b, k=k, login=lg, lc=lc) for v, c, r, b, k, lg, lc in db.execute(
    "SELECT source_visitor, created, redeemed, bytes, keys, login, login_carried FROM domain_moves WHERE created>=?", (FLIP,)) if v not in qa]

def pct(xs, p):
    xs = sorted(xs); return xs[min(len(xs) - 1, int(round(p * (len(xs) - 1))))] if xs else None

for name, lo, hi in [('Trước bản gửi thẳng (00:34–02:28)', FLIP, DIRECT), ('Sau bản gửi thẳng (02:28–nay)', DIRECT, 10**14)]:
    e = [x for x in ev if lo <= x['t'] < hi]; t = [x for x in tk if lo <= x['c'] < hi]
    print('\n==', name)
    by = {}
    for x in e: by.setdefault((x['a'], x['k'] or '', x['r'] or ''), set()).add(x['v'])
    for key, vs in sorted(by.items(), key=lambda kv: -len(kv[1])):
        n = sum(1 for x in e if (x['a'], x['k'] or '', x['r'] or '') == key)
        print(f'  {key[0]:9} {key[1]:7} {key[2]:16} thiết bị={len(vs):4}  lượt={n}')
    red = [x for x in e if x['a'] == 'redeemed']; fail = [x for x in e if x['a'] == 'failed']
    tried = {x['v'] for x in red} | {x['v'] for x in fail}
    ok = {x['v'] for x in red}
    print(f'  Người có dữ liệu thử chuyển: {len(tried)} thiết bị; chuyển xong: {len(ok)}; chưa xong: {len(tried - ok)}')
    ms = [x['ms'] for x in red if isinstance(x['ms'], (int, float))]
    if ms: print(f'  Thời gian vé (server, ms): trung vị={statistics.median(ms):.0f} p90={pct(ms,0.9)} max={max(ms)} (n={len(ms)})')
    b = [x['b'] for x in t]
    if b: print(f'  Vé: tạo={len(t)} đổi xong={sum(1 for x in t if x["r"])}; bộ nhớ KB trung vị={statistics.median(b)/1024:.0f} p90={pct(b,0.9)/1024:.0f} max={max(b)/1024:.0f}')
    lg = [x for x in t if x['login']]
    if lg: print(f'  Vé có đăng nhập={len(lg)}; mang đăng nhập sang={sum(1 for x in lg if x["lc"])}')
    small = [x for x in t if x['k'] <= 4 and x['b'] % 1000 == 104]
    if small: print(f'  (Vé nghi phiên thử tự động, 4 khóa/kích thước tròn: {len(small)})')

# Thiết bị còn kẹt ở domain cũ: có hoạt động ở domain cũ sau khi bật, sau lần cuối đó không có chuyển thành công.
last_old = {v: t for v, t in db.execute("SELECT visitor, max(occurred) FROM research_events WHERE json_extract(source,'$.host')=? AND occurred>=? GROUP BY visitor", (OLD, DIRECT)) if v not in qa}
moved = {}
for x in ev:
    if x['a'] in ('redeemed', 'arrived'): moved[x['v']] = max(moved.get(x['v'], 0), x['t'])
reasons = {}
for x in ev:
    if x['a'] in ('failed', 'skipped') and x['t'] >= DIRECT: reasons.setdefault(x['v'], set()).add(x['a'] + ':' + (x['r'] or ''))
stuck = [v for v, t in last_old.items() if moved.get(v, 0) < t]
print(f'\n== Thiết bị có hoạt động ở domain cũ sau 02:28: {len(last_old)}; chưa chuyển sau lần cuối ở đó: {len(stuck)}')
cnt = {}
for v in stuck:
    for r in reasons.get(v, {'(không có sự kiện chuyển nhà: tab mở từ trước khi bật/đang chơi)'}): cnt[r] = cnt.get(r, 0) + 1
for r, n in sorted(cnt.items(), key=lambda kv: -kv[1]): print(f'  {r}: {n}')

# Khớp số liệu
red_ev = sum(1 for x in ev if x['a'] == 'redeemed'); red_tk = sum(1 for x in tk if x['r'])
dup = db.execute('SELECT count(*)-count(DISTINCT event) FROM research_events WHERE received>=?', (FLIP,)).fetchone()[0]
hosts = db.execute("SELECT coalesce(json_extract(source,'$.host'),'(none)'), count(DISTINCT visitor) FROM research_events WHERE occurred>=? GROUP BY 1", (DIRECT,)).fetchall()
print(f'\n== Khớp: vé đổi xong={red_tk}, sự kiện redeemed={red_ev}; mã sự kiện trùng từ lúc bật={dup}')
print('  Thiết bị theo domain sau 02:28:', ', '.join(f'{h}={n}' for h, n in hosts))
