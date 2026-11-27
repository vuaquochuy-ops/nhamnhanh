"""Kiểm tra thêm: (a) D1 Cháy Não vs Nước Rút ván đầu trong cùng cohort ngày + cùng số ván ngày đầu (trình duyệt thường);
(b) khoảng trống nhận sự kiện tối 06/11 (API sập) và thời điểm lỗi chuyển Safari sau bản sửa. Chỉ đọc, in tổng hợp.
Dùng: python3 -I check.py /đường/dẫn/latest.sqlite /đường/dẫn/qa-test-identities.txt"""
import sys, json, runpy, io, contextlib, collections, datetime as dt
here = __file__.rsplit('/', 1)[0]
sys.argv = ['extra.py'] + sys.argv[1:]
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path(here + '/extra.py', run_name='lib')
first, days, d0, eligible, pct, db, D, VN, ts = (g[k] for k in ('first', 'days', 'd0', 'eligible', 'pct', 'db', 'D', 'VN', 'ts'))
out = {}
# (a) stratify
def b(n): return '0-1' if n <= 1 else '2-3' if n <= 3 else '4-9' if n <= 9 else '10+'
cell = collections.defaultdict(lambda: [0, 0])
for v, f in first.items():
    if f['ia'] or f['mode'] not in ('sprint', 'blitz') or not eligible(v, 1): continue
    k = (str(f['d']) if f['d'] in (dt.date(2026, 10, 14), dt.date(2026, 10, 28), dt.date(2026, 11, 3)) else 'ngay_thuong', b(d0(v)[0]), f['mode'])
    cell[k][0] += 1; cell[k][1] += f['d'] + D(1) in days[v]
rows = collections.defaultdict(dict)
for (c, bb, m), (n, r) in sorted(cell.items()): rows[f'{c}|{bb}'][m] = dict(n=n, D1=pct(r, n))
out['blitz_vs_sprint_strat'] = rows
# Mantel-Haenszel OR blitz vs sprint qua các tầng
num = den = 0
for key, mm in rows.items():
    if 'blitz' in mm and 'sprint' in mm:
        a = cell[(*key.split('|'), 'blitz')]; s = cell[(*key.split('|'), 'sprint')]
        N = a[0] + s[0]; num += a[1] * (s[0] - s[1]) / N; den += s[1] * (a[0] - a[1]) / N
out['MH_OR_blitz_vs_sprint_D1'] = round(num / den, 2) if den else None
# (b) khoảng trống nhận sự kiện 06/11 21:00–snapshot
rec = [r[0] for r in db.execute('select received from research_events where received>=? order by received', (ts(2026, 11, 6, 21, 0),))]
gaps = sorted(((b - a, a, b) for a, b in zip(rec, rec[1:])), reverse=True)[:3]
f = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).strftime('%H:%M:%S')
out['gaps_received_after_21h'] = [dict(phut=round(x / 60000, 1), tu=f(a), den=f(b)) for x, a, b in gaps]
fails = [(o, json.loads(d).get('escapeFailure')) for o, d in db.execute("select occurred,data from research_events where type='escape_flow' and occurred>=? and json_extract(data,'$.action')='handoff_failed'", (ts(2026, 11, 6, 16, 45),))]
out['fails_after_fix'] = collections.Counter(f'{f(o)[:4]}x {r}' for o, r in fails)
print(json.dumps(out, ensure_ascii=False, indent=1, default=str))
