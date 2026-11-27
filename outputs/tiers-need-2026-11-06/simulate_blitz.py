"""Mô phỏng mốc điểm Cháy Não b8 trên chuỗi ván thật (ván đủ 60s, theo thiết bị). Chỉ in tổng hợp.
python3 -I simulate_blitz.py work/analytics/latest.sqlite
"""
import json, sqlite3, sys
from collections import defaultdict
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
flags = {r[0] for r in db.execute("select identity from research_flags where is_test=1")}
plays, starts = {}, defaultdict(int)
for v, p, t, typ, d in db.execute("select visitor, play, occurred, type, data from research_events where mode='blitz' and type in ('finish','start')"):
    if v in flags: continue
    try: j = json.loads(d)
    except Exception: continue
    if j.get('rules') != 'b8': continue
    if typ == 'start':
        starts[(v, p)] = t; continue
    if (j.get('ms') or 0) < 59000: continue
    plays.setdefault((v, p), (t, j.get('score') or 0))
dev = defaultdict(list)
for (v, p), x in plays.items(): dev[v].append(x)
# Ván bắt đầu nhưng không có finish đủ 60s = chưa đạt (giống Nước Rút tính bỏ là chưa đạt)
devall = defaultdict(list)
for (v, p), t in starts.items():
    devall[v].append((t, plays[(v, p)][1] if (v, p) in plays else -1))
for (v, p), x in plays.items():
    if (v, p) not in starts: devall[v].append(x)
out = {'devicesFull': len(dev), 'devicesStarted': len(devall)}
def sim(seqs, th):
    reach = [0] * (len(th) + 1); need = [[] for _ in th]
    for xs in seqs:
        xs.sort(); tier = 0; recent = []; n = 0
        for _, s in xs:
            if tier >= len(th): break
            n += 1; recent = (recent + [s >= th[tier]])[-3:]
            if sum(recent) >= 2:
                need[tier].append(n); tier += 1; recent = []; n = 0
        reach[tier] += 1
    tot = len(seqs)
    atleast = [sum(reach[k:]) for k in range(1, len(th) + 1)]
    med = lambda a: sorted(a)[len(a) // 2] if a else None
    return {'passTierAtLeast': [[a, round(100 * a / tot, 2)] for a in atleast], 'medianPlaysToPass': [med(x) for x in need]}
cands = {
  'A_1000_1500_2200_3000_4000': [1000, 1500, 2200, 3000, 4000],
  'B_1200_1800_2500_3300_4200': [1200, 1800, 2500, 3300, 4200],
  'C_1500_2000_2600_3300_4000': [1500, 2000, 2600, 3300, 4000],
  'D_800_1400_2000_2800_3800': [800, 1400, 2000, 2800, 3800],
}
for k, th in cands.items():
    out[k] = {'fullOnly': sim([list(x) for x in dev.values()], th), 'startedQuitAsFail': sim([list(x) for x in devall.values()], th)}
# ≥5 ván: phân bố kỷ lục để đặt mốc
pb5 = sorted(max(s for _, s in xs) for xs in dev.values() if len(xs) >= 5)
out['pbAmong5plus'] = {f'p{q}': pb5[int(q / 100 * (len(pb5) - 1))] for q in (25, 50, 75, 90, 95, 99)} | {'n': len(pb5)}
first = sorted(sorted(xs)[0][1] for xs in dev.values())
out['firstPlayScore'] = {f'p{q}': first[int(q / 100 * (len(first) - 1))] for q in (25, 50, 75, 90)}
print(json.dumps(out, ensure_ascii=False, indent=1))
