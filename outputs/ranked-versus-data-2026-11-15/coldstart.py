"""Cold start: dùng lịch sử 1v1 (vs6, finish) để hiệu chỉnh quy đổi NQ -> điểm hạng, và xem phân bố bậc nếu khởi đầu từ NQ.
Read-only. Chỉ in số tổng hợp. NQ là NQ hiện tại lúc snapshot (không phải lúc đấu)."""
import json, math, sqlite3
from collections import Counter
from pathlib import Path
HUB = Path(__file__).resolve().parents[2]
DBP = HUB / 'work/analytics/latest.sqlite'
db = sqlite3.connect(DBP.as_uri() + '?mode=ro', uri=True)
bad = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
bad |= {l.strip() for l in open(DBP.parent / 'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
RHO_MEAN, RHO_SD = 1.1, 0.36
nq = {u: max(40, 100 + 15 * (rho - RHO_MEAN) / RHO_SD) for u, rho, n in db.execute('select user_id,rho,n from ratings') if n >= 60 and u not in bad}
strip = lambda x: x.split(':', 1)[1] if ':' in x else x
games = []; allfin = 0; players = Counter()
for a, b, w, cause in db.execute("select a,b,winner,cause from versus_matches where rules='vs6'"):
    if cause != 'finish' or strip(a) in bad or strip(b) in bad: continue
    allfin += 1; players[a] += 1; players[b] += 1
    if a.startswith('u:') and b.startswith('u:') and strip(a) in nq and strip(b) in nq and w in (a, b):
        games.append((nq[strip(a)] - nq[strip(b)], 1 if w == a else 0, a, b))
out = {'finished_vs6_all_time': allfin, 'players_all_time': len(players), 'players_ge5_finished': sum(c >= 5 for c in players.values()),
       'games_both_nq': len(games), 'players_in_those': len({x for g in games for x in g[2:]})}
# Ước lượng k: P(a thắng) = 1/(1+10^(-k*dNQ/400)), cực đại hợp lý theo lưới
def ll(k):
    s = 0
    for d, y, *_ in games:
        p = 1 / (1 + 10 ** (-k * d / 400)); p = min(max(p, 1e-9), 1 - 1e-9)
        s += math.log(p if y else 1 - p)
    return s
grid = [x / 2 for x in range(0, 81)]
best = max(grid, key=ll)
# khoảng tin cậy thô theo độ giảm log-likelihood 1.92
ci = [k for k in grid if ll(best) - ll(k) <= 1.92]
out['k_best'] = best; out['k_ci95_approx'] = [min(ci), max(ci)]
# tỷ lệ thắng thực tế theo chênh NQ
bins = Counter(); wins = Counter()
for d, y, *_ in games:
    for dd, yy in ((d, y), (-d, 1 - y)):
        b = '0-5' if abs(dd) < 5 else '5-15' if abs(dd) < 15 else '15-30' if abs(dd) < 30 else '30+'
        if dd > 0 or b == '0-5': bins[b] += 1; wins[b] += yy
out['win_rate_of_higher_nq'] = {b: {'n': bins[b], 'win': round(wins[b] / bins[b], 3)} for b in ('0-5', '5-15', '15-30', '30+') if bins[b]}
# Phân bố bậc nếu khởi đầu 1500 + k*(NQ-100), chặn 1100-2000
def tier(r):
    for name, lo in (('Giáo sư', 2100), ('Phó giáo sư', 2000), ('Tiến sĩ', 1900), ('Thạc sĩ', 1800), ('Cử nhân', 1700)):
        if r >= lo: return name
    return 'Lớp %d' % (1 if r < 900 else min(12, 2 + int((r - 900) // 70)))
for k in (10, best):
    c = Counter(tier(min(2000, max(1100, 1500 + k * (v - 100)))) for v in nq.values())
    out[f'tier_dist_k{k}'] = dict(sorted(c.items(), key=lambda x: -x[1]))
out['nq_players'] = len(nq)
Path(__file__).with_name('coldstart.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(json.dumps(out, ensure_ascii=False))
