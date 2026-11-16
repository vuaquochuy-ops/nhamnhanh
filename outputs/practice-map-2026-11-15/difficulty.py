"""Độ khó thật từng dạng cho bản đồ luyện tập (chỉ đọc, chỉ in số tổng hợp).

Nguồn: bảng skill_stats (mỗi dòng = một dạng trong một ván chơi đơn: n lượt, ok đúng, sk bỏ,
ms = thời gian các câu đúng ngay lần đầu, tối đa 20/ván). Loại visitor có cờ test và ID trong
danh sách QA nội bộ. Không in ID.

Chạy: python3 difficulty.py <latest.sqlite> <skills.ts> <qa-identities.txt> <out.json>
"""
import sqlite3, json, sys, re, collections, statistics as st
from pathlib import Path

db_path, skills_path, qa_path, out_path = sys.argv[1:5]
db = sqlite3.connect(Path(db_path).resolve().as_uri() + '?mode=ro', uri=True)
src = open(skills_path, encoding='utf-8').read()
D = {m.group(1): (float(m.group(2)), m.group(3)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+), name: '([^']+)'", src)}

test = {r[0] for r in db.execute("select identity from research_flags where is_test=1")}
try:
    test |= set(re.findall(r'\b[a-f0-9]{32}\b', open(qa_path, encoding='utf-8').read()))
except FileNotFoundError:
    pass

A = collections.defaultdict(lambda: {'n': 0, 'ok': 0, 'sk': 0, 'ms': [], 'vis': collections.defaultdict(lambda: [0, 0, []]), 'modes': collections.Counter()})
first = last = None
rows = 0
for vis, mode, sk_, n, ok, sk, ms, created in db.execute("select visitor,mode,skill,n,ok,sk,ms,created from skill_stats"):
    if vis in test or sk_ not in D:
        continue
    rows += 1
    first = created if first is None else min(first, created); last = created if last is None else max(last, created)
    a = A[sk_]; a['n'] += n; a['ok'] += ok; a['sk'] += sk; a['modes'][mode] += n
    try:
        t = [x for x in json.loads(ms) if isinstance(x, (int, float)) and 150 <= x <= 120000]
    except Exception:
        t = []
    a['ms'] += t
    v = a['vis'][vis]; v[0] += n; v[1] += ok; v[2] += t

def q(xs, p):
    xs = sorted(xs); k = (len(xs) - 1) * p; f = int(k); c = min(f + 1, len(xs) - 1)
    return xs[f] + (xs[c] - xs[f]) * (k - f)

def bar(d): return max(3.0, 2.6 * d)

out = {'rows': rows, 'firstCreated': first, 'lastCreated': last, 'excludedTestIds': len(test), 'skills': {}}
for k, (d, name) in D.items():
    a = A.get(k)
    if not a or a['n'] == 0:
        out['skills'][k] = {'name': name, 'd': d, 'n': 0}
        continue
    t = a['ms']; acc = a['ok'] / a['n']
    r = {'name': name, 'd': d, 'n': a['n'], 'visitors': len(a['vis']), 'acc': acc, 'skip': a['sk'] / a['n'],
         'wrong': (a['n'] - a['ok'] - a['sk']) / a['n'], 'times': len(t), 'modes': dict(a['modes'])}
    if len(t) >= 30:
        r.update({'p25': q(t, .25) / 1000, 'p50': q(t, .5) / 1000, 'p60': q(t, .6) / 1000, 'p70': q(t, .7) / 1000, 'p75': q(t, .75) / 1000, 'p90': q(t, .9) / 1000})
        r['eff'] = r['p50'] / acc if acc else None
        # ước tỷ lệ người chơi (đủ ≥10 câu đúng có giờ) sẽ đạt màn Tốc độ: đúng × nhanh hơn mốc ≥ 80%
        cand = {'old': 0.6 * bar(d), 'p50': r['p50'], 'p60': r['p60'], 'p70': r['p70'], 'p75': r['p75']}
        exp = [(v[1] / v[0], v[2]) for v in a['vis'].values() if v[0] > 0 and len(v[2]) >= 10]
        r['speedSample'] = len(exp)
        if exp:
            def pass_at(m):
                return sum(1 for accv, tv in exp if accv * sum(1 for x in tv if x / 1000 <= m) / len(tv) >= 0.8) / len(exp)
            r['passSpeed'] = {c: pass_at(m) for c, m in cand.items()}
            # mốc nhỏ nhất (bước 0,1s) để tỷ lệ ước đạt màn Tốc độ chạm mục tiêu; None nếu không chạm được
            r['calibrated'] = {}
            for target in (0.3, 0.4, 0.5):
                found = None
                for i in range(5, 301):
                    if pass_at(i / 10) >= target:
                        found = i / 10; break
                r['calibrated'][str(target)] = found
            r['passCeiling'] = pass_at(120)
            # mốc theo tỷ lệ trong nhóm người đã đủ chính xác (≥80% đúng): bao nhiêu % trong số đó kịp mốc
            ceil = r['passCeiling']
            r['calibratedAmongAccurate'] = {}
            for target in (0.7, 0.8, 0.9):
                found = None
                if ceil > 0:
                    for i in range(5, 301):
                        if pass_at(i / 10) >= target * ceil:
                            found = i / 10; break
                r['calibratedAmongAccurate'][str(target)] = found
        acc_v = [v[1] / v[0] for v in a['vis'].values() if v[0] >= 10]
        r['accSample'] = len(acc_v)
        if acc_v:
            r['passAccuracy'] = sum(1 for x in acc_v if x >= 0.8) / len(acc_v)
    out['skills'][k] = r
json.dump(out, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('rows', rows, 'skills with data', sum(1 for s in out['skills'].values() if s.get('n')), 'with timing', sum(1 for s in out['skills'].values() if 'p50' in s))
