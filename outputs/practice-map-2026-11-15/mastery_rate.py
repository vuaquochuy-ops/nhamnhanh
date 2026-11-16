"""Mốc mỗi câu cho màn Thành thạo (16/11/2026): ~88% người đã làm đúng ≥80% qua trong một lượt
(20 câu, cần ≥16 câu vừa đúng vừa kịp mốc). Cùng cách tính attempt_rate.py (mục tiêu Tốc độ 60%, kiểm tra 50%, thi 40%).
Nếu không mốc nào ≤ 40 giây đạt 88% (nhóm có người làm sai nhiều), lấy mốc đạt 99% mức trần (qua khi không giới hạn giờ).
In/ghi số tổng hợp, không ID. Chạy: python3 -I mastery_rate.py latest.sqlite skills.ts qa.txt difficulty.json"""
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
TARGET = 0.88
out = {}
for k, s in DIFF.items():
    if s.get('speedSample', 0) < 100 or s.get('visitors', 0) < 300: continue
    rows = [(v[1] / v[0], sorted(v[2])) for v in V[k].values() if v[0] > 0 and len(v[2]) >= 10 and v[1] / v[0] >= 0.8]
    rate = lambda m: sum(tail(a * sum(1 for x in t if x / 1000 <= m) / len(t)) for a, t in rows) / len(rows)
    ceiling = sum(tail(a) for a, _ in rows) / len(rows)
    goal = min(TARGET, 0.99 * ceiling)
    m = next((i / 10 for i in range(5, 401) if rate(i / 10) >= goal), 40.0)
    out[k] = {'name': s['name'], 'mocCau': m, 'target': round(goal, 3), 'ceiling': round(ceiling, 3), 'n': len(rows)}
    print(k, s['name'], m, 'goal', round(goal, 2), 'ceiling', round(ceiling, 2))
json.dump({'snapshot': '2026-11-13 14:40:51 VN', 'method': __doc__, 'skills': out},
          open(Path(sys.argv[4]).with_name('mastery_rate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
