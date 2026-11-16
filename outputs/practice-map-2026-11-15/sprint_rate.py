"""Mốc màn Học Hành kiểu Nước Rút (16/11/2026).
Một lượt: đồng hồ chạy tổng, làm đến khi đủ 20 câu đúng; câu sai tốn thời gian + 2 giây phạt.
Mỗi người (thiết bị): tỷ lệ đúng a, mẫu giờ câu đúng t. Câu sai: giả định tốn trung vị giờ câu đúng của người đó + 2s.
Mốc M (bước 1 giây) nhỏ nhất sao cho tỷ lệ lượt về đích ≤ M trong nhóm đạt mục tiêu:
  Thành thạo ~88% (mọi người có ≥10 câu đúng có giờ), Tốc độ 60%, kiểm tra 50%, thi 40% (nhóm đã làm đúng ≥80%).
Chỉ in/ghi số tổng hợp, không ID. Chạy:
  python3 -I sprint_rate.py latest.sqlite skills.ts qa.txt difficulty.json"""
import sqlite3, json, sys, re, collections, random, statistics as st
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

rng = random.Random(20261116)
SIMS, MAXV, NEED, PEN = 60, 1500, 20, 2.0
TARGETS = {'thanh_thao': (0.88, 0.0), 'toc_do': (0.60, 0.8), 'kiem_tra': (0.50, 0.8), 'thi': (0.40, 0.8)}

def sim_totals(a, t):
    med = st.median(t) / 1000; out = []
    for _ in range(SIMS):
        tot, ok = 0.0, 0
        while ok < NEED and tot < 600:
            if rng.random() < a: tot += rng.choice(t) / 1000; ok += 1
            else: tot += med + PEN
        out.append(tot)
    return out

out = {}
for k, s in DIFF.items():
    if s.get('speedSample', 0) < 100 or s.get('visitors', 0) < 300: continue
    rows = [(v[1] / v[0], v[2]) for v in V[k].values() if v[0] > 0 and len(v[2]) >= 10]
    rng.shuffle(rows)
    res = {'name': s['name'], 'visitors': len(rows), 'oldPerQ': round(0.6 * max(3, 2.6 * s['d']), 1)}
    for name, (target, min_acc) in TARGETS.items():
        grp = [r for r in rows if r[0] >= min_acc][:MAXV]
        totals = sorted(x for a, t in grp for x in sim_totals(a, t))
        m = totals[min(len(totals) - 1, int(target * len(totals)))]
        res[name] = {'mocGiay': float(int(m) + 1), 'n': len(grp)}
    out[k] = res
    print(k, s['name'], {n: res[n]['mocGiay'] for n in TARGETS}, 'per-q cũ×20 =', round(res['oldPerQ'] * 20))
# Tỷ lệ mốc tổng / (20 × mốc thiết kế cũ mỗi câu), dùng cho dạng thiếu dữ liệu
ratio = {n: st.median(o[n]['mocGiay'] / (20 * o['oldPerQ']) for o in out.values()) for n in TARGETS}
print('trung vị mốc/(20×mốc cũ mỗi câu):', {n: round(r, 3) for n, r in ratio.items()})
json.dump({'snapshot': '2026-11-13 14:40:51 VN', 'method': __doc__, 'ratio': ratio, 'skills': out},
          open(Path(sys.argv[4]).with_name('sprint_rate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
