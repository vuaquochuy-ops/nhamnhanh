"""Ước tỷ lệ qua màn Tốc độ trong MỘT lượt (20 câu, cần 16 câu đúng và kịp mốc) với các mốc khác nhau.
Mỗi người: p = tỷ lệ đúng × tỷ lệ câu đúng nhanh hơn mốc; lượt qua nếu Binomial(20, p) ≥ 16.
Chỉ xét người có ≥10 câu đúng có giờ. In số tổng hợp, không ID.
Chạy: python3 -I attempt_rate.py latest.sqlite skills.ts qa.txt difficulty.json"""
import sqlite3, json, sys, re, collections, math
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
src = open(sys.argv[2], encoding='utf-8').read()
D = {m.group(1): float(m.group(2)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+)", src)}
test = {r[0] for r in db.execute("select identity from research_flags where is_test=1")}
test |= set(re.findall(r'\b[a-f0-9]{32}\b', open(sys.argv[3], encoding='utf-8').read()))
DIFF = json.load(open(sys.argv[4], encoding='utf-8'))['skills']
V = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, []]))
for vis, sk_, n, ok, ms in db.execute("select visitor,skill,n,ok,ms from skill_stats"):
    if vis in test or sk_ not in D: continue
    v = V[sk_][vis]; v[0] += n; v[1] += ok
    try: v[2] += [x for x in json.loads(ms) if 150 <= x <= 120000]
    except Exception: pass
def tail(p, n=20, k=16): return sum(math.comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k, n + 1))
out = {}
for k, s in DIFF.items():
    if s.get('speedSample', 0) < 100 or s.get('visitors', 0) < 300: continue
    old = round(0.6 * max(3, 2.6 * s['d']), 1)
    moc = {'cũ': old, '40%': s['calibrated']['0.4'], '60% nhóm đúng': s['calibratedAmongAccurate']['0.7'] and None, '80% nhóm đúng': s['calibratedAmongAccurate']['0.8']}
    rows = [(v[1] / v[0], v[2]) for v in V[k].values() if v[0] > 0 and len(v[2]) >= 10]
    acc_rows = [r for r in rows if r[0] >= 0.8]
    res = {}
    for name, m in moc.items():
        if m is None: continue
        f = lambda r: tail(r[0] * sum(1 for x in r[1] if x / 1000 <= m) / len(r[1]))
        res[name] = {'tất cả': sum(map(f, rows)) / len(rows), 'đã làm đúng': sum(map(f, acc_rows)) / len(acc_rows)}
    out[k] = {'name': s['name'], 'moc': moc, 'res': res}
json.dump(out, open(Path(sys.argv[4]).with_name('attempt_rate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
import statistics as st
for name in ('cũ', '40%', '80% nhóm đúng'):
    a = [o['res'][name]['tất cả'] for o in out.values()]; b = [o['res'][name]['đã làm đúng'] for o in out.values()]
    print(name, 'một lượt, tất cả: trung vị %.0f%% (%.0f–%.0f)' % (st.median(a) * 100, min(a) * 100, max(a) * 100),
          '| nhóm đã làm đúng: trung vị %.0f%% (%.0f–%.0f)' % (st.median(b) * 100, min(b) * 100, max(b) * 100))

# Mốc để tỷ lệ qua MỘT lượt trong nhóm đã làm đúng đạt mục tiêu (40/50/60/70%)
cal = {}
for k, s in DIFF.items():
    if k not in out: continue
    acc_rows = [(v[1] / v[0], v[2]) for v in V[k].values() if v[0] > 0 and len(v[2]) >= 10 and v[1] / v[0] >= 0.8]
    cal[k] = {}
    for target in (0.4, 0.5, 0.6, 0.7):
        found = None
        for i in range(5, 401):
            m = i / 10
            if sum(tail(a * sum(1 for x in t if x / 1000 <= m) / len(t)) for a, t in acc_rows) / len(acc_rows) >= target:
                found = m; break
        cal[k][str(target)] = found
    out[k]['perAttempt'] = cal[k]
json.dump(out, open(Path(sys.argv[4]).with_name('attempt_rate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k in ['C1', 'M2', 'C6', 'M4', 'P2', 'M5', 'C8']:
    if k in out: print(k, out[k]['name'], 'cũ', out[k]['moc']['cũ'], '80%nhóm', out[k]['moc']['80% nhóm đúng'], 'một lượt 50/60/70:', cal[k])
r = [cal[k]['0.6'] / out[k]['moc']['cũ'] for k in cal]; print('trung vị mốc(60%/lượt)/mốc cũ', round(st.median(r), 2))
