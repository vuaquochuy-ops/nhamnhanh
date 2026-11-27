"""Số liệu cho thiết kế Đấu xếp hạng 1v1 (docs/product/ranked-versus-draft.md).

Đọc read-only work/analytics/latest.sqlite. Chỉ in số tổng hợp.
1) Người chơi cùng lúc theo giờ VN, 14 ngày VN trọn vẹn gần nhất.
2) Từng câu (tracking data.questions) theo dải NQ và độ khó: tỷ lệ đúng/bỏ qua, thời gian nghĩ.
3) Trận 1v1 thật: số trận, thời lượng.
Loại research_flags is_test=1 và qa-test-identities.txt.
"""
import json, math, sqlite3, statistics as st, sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

HUB = Path(__file__).resolve().parents[2]
DBP = HUB / 'work/analytics/latest.sqlite'
db = sqlite3.connect(DBP.as_uri() + '?mode=ro', uri=True)
VN = timezone(timedelta(hours=7))
man = json.loads(db.execute('select json from analytics_manifest').fetchone()[0])

bad = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
try:
    bad |= {l.strip() for l in open(DBP.parent / 'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
except FileNotFoundError:
    pass

snap_ms = man.get('snapshotAt') or man.get('generatedAt')
if isinstance(snap_ms, str):
    snap_ms = int(datetime.fromisoformat(snap_ms.replace('Z', '+00:00')).timestamp() * 1000)
snap_vn = datetime.fromtimestamp(snap_ms / 1000, VN)
end_day = snap_vn.replace(hour=0, minute=0, second=0, microsecond=0)  # 00:00 VN hôm nay
start_day = end_day - timedelta(days=14)
T0, T1 = int(start_day.timestamp() * 1000), int(end_day.timestamp() * 1000)
out = {'snapshot': man, 'window_vn': [start_day.isoformat(), end_day.isoformat()], 'excluded_identities': len(bad)}

def ok(visitor, user):
    return visitor not in bad and (user is None or user not in bad)

def pct(xs, p):
    if not xs: return None
    xs = sorted(xs); k = (len(xs) - 1) * p
    f = math.floor(k); c = min(f + 1, len(xs) - 1)
    return round(xs[f] + (xs[c] - xs[f]) * (k - f), 1)

# ---------- 1) Người chơi cùng lúc ----------
GAME = ('start', 'first_input', 'first_submit', 'heartbeat', 'finish', 'quit')
plays = {}  # play -> [visitor, first, last, mode]
q = f"select play,visitor,user_id,occurred,mode from research_events where occurred>=? and occurred<? and play is not null and type in ({','.join('?'*len(GAME))})"
for play, vis, uid, occ, mode in db.execute(q, (T0, T1, *GAME)):
    if not ok(vis, uid): continue
    p = plays.get(play)
    if p is None: plays[play] = [vis, occ, occ, mode]
    else:
        if occ < p[1]: p[1] = occ
        if occ > p[2]: p[2] = occ
minute_all = defaultdict(set); minute_vs = defaultdict(set); minute_multi = defaultdict(set)
for vis, a, b, mode in plays.values():
    if b - a > 3 * 3600_000: b = a + 3 * 3600_000  # chặn play kéo dài bất thường
    for m in range(a // 60000, b // 60000 + 1):
        minute_all[m].add(vis)
        if mode == 'versus': minute_vs[m].add(vis)
        if mode in ('versus', 'group'): minute_multi[m].add(vis)
by_hour = defaultdict(lambda: {'all': [], 'versus': []})
for m in range(T0 // 60000, T1 // 60000):
    h = datetime.fromtimestamp(m * 60, VN).hour
    by_hour[h]['all'].append(len(minute_all.get(m, ())))
    by_hour[h]['versus'].append(len(minute_vs.get(m, ())))
conc = {}
for h in range(24):
    a = by_hour[h]['all']; v = by_hour[h]['versus']
    conc[h] = {'all_median': pct(a, .5), 'all_p90': pct(a, .9), 'all_max': max(a), 'versus_median': pct(v, .5), 'versus_p90': pct(v, .9), 'share_minutes_all_ge2': round(sum(x >= 2 for x in a) / len(a), 3)}
daily_peak = defaultdict(int)
for m, s in minute_all.items():
    d = datetime.fromtimestamp(m * 60, VN).date().isoformat(); daily_peak[d] = max(daily_peak[d], len(s))
out['concurrency_by_hour_vn'] = conc
out['daily_peak_concurrent'] = dict(sorted(daily_peak.items()))
out['plays_in_window'] = len(plays)
out['visitors_in_window'] = len({p[0] for p in plays.values()})

# ---------- 2) Từng câu theo dải NQ ----------
RHO_MEAN, RHO_SD = 1.1, 0.36
nq = {u: max(40, 100 + 15 * (rho - RHO_MEAN) / RHO_SD) for u, rho, n in db.execute('select user_id,rho,n from ratings') if n >= 60}
seen = set(); rows = []  # (band, mode, d, outcome, ms, play)
outcomes = defaultdict(int)
# Dùng toàn bộ lịch sử có data.questions (luật hiện hành) để đủ mẫu; NQ là NQ hiện tại tại thời điểm snapshot.
for play, vis, uid, mode, data in db.execute("select play,visitor,user_id,mode,data from research_events where type in ('heartbeat','finish','quit') and mode in ('blitz','sprint','versus') and data like '%\"questions\"%'"):
    if uid is None or uid not in nq or not ok(vis, uid): continue
    try: qs = json.loads(data).get('questions') or []
    except Exception: continue
    band = int(nq[uid] // 10 * 10)
    for x in qs:
        key = (play, x.get('n'))
        if key in seen: continue
        seen.add(key)
        o = x.get('outcome'); outcomes[o] += 1
        if x.get('ms') is None or x.get('d') is None: continue
        rows.append((band, mode, float(x['d']), o, int(x['ms']), play, uid))
out['question_outcome_values'] = dict(outcomes)
out['question_rows_with_nq'] = len(rows)
out['players_with_nq_and_questions'] = len({r[6] for r in rows})

def dbin(d):
    return '<2' if d < 2 else '2-2.5' if d < 2.5 else '2.5-3' if d < 3 else '3-4' if d < 4 else '4+'
cells = defaultdict(list)
for band, mode, d, o, ms, play, uid in rows:
    cells[(band, dbin(d))].append((o, ms, uid))
    cells[(band, 'all')].append((o, ms, uid))
table = {}
for (band, b), xs in sorted(cells.items()):
    n = len(xs); corr = [ms for o, ms, _ in xs if o == 'correct']
    table[f'NQ{band}|{b}'] = {'n': n, 'players': len({u for *_, u in xs}), 'acc': round(len(corr) / n, 3),
        'skip': round(sum(o == 'skip' or o == 'skipped' for o, *_ in xs) / n, 3),
        'ms_correct_p2': pct(corr, .02), 'p10': pct(corr, .1), 'p50': pct(corr, .5), 'p90': pct(corr, .9),
        'ms_wrong_p50': pct([ms for o, ms, _ in xs if o != 'correct'], .5)}
out['by_nq_band_and_d'] = table

# versus so với chơi đơn cùng dải
mv = defaultdict(lambda: defaultdict(list))
for band, mode, d, o, ms, play, uid in rows:
    mv[band]['versus' if mode == 'versus' else 'solo'].append((o, ms))
cmp = {}
for band, g in sorted(mv.items()):
    cmp[f'NQ{band}'] = {k: {'n': len(v), 'acc': round(sum(o == 'correct' for o, _ in v) / len(v), 3), 'p50_correct': pct([ms for o, ms in v if o == 'correct'], .5)} for k, v in g.items()}
out['versus_vs_solo_by_band'] = cmp

# Phong độ: lệch log trung vị thời gian câu đúng của từng ván so với trung vị của chính người đó
per_play = defaultdict(list); per_user = defaultdict(list); play_user = {}
for band, mode, d, o, ms, play, uid in rows:
    if o == 'correct' and 1.8 <= d < 3.2:
        per_play[play].append(ms); per_user[uid].append(ms); play_user[play] = uid
devs = []
for play, xs in per_play.items():
    if len(xs) >= 8 and len(per_user[play_user[play]]) >= 40:
        devs.append(math.log(st.median(xs) / st.median(per_user[play_user[play]])))
out['form_sd_log'] = {'plays': len(devs), 'sd': round(st.pstdev(devs), 3) if devs else None}

# Nhịp nối tiếp: sau câu sai, câu đúng kế tiếp chậm hơn bao nhiêu
seqs = defaultdict(list)
for band, mode, d, o, ms, play, uid in rows: seqs[play].append((o, ms, d))
after_wrong, normal = [], []
for xs in seqs.values():
    for i in range(1, len(xs)):
        if xs[i][0] == 'correct' and 1.8 <= xs[i][2] < 3.2:
            (after_wrong if xs[i - 1][0] != 'correct' else normal).append(xs[i][1])
out['after_error'] = {'p50_after_wrong': pct(after_wrong, .5), 'p50_after_correct': pct(normal, .5), 'n_after_wrong': len(after_wrong)}

# ---------- 3) Trận 1v1 thật ----------
vm = [r for r in db.execute('select a,b,winner,cause,duration,created,rules from versus_matches where created>=? and created<?', (T0, T1)) if r[0] not in bad and r[1] not in bad]
fin = [r for r in vm if r[3] == 'finish']
out['versus_matches'] = {'all': len(vm), 'finish': len(fin), 'causes': dict(__import__('collections').Counter(r[3] for r in vm)),
    'rules': dict(__import__('collections').Counter(r[6] for r in vm)), 'pairs': len({tuple(sorted(r[:2])) for r in vm}),
    'players': len({x for r in vm for x in r[:2]}),
    'duration_s_finish': {p: (pct([r[4] for r in fin], p / 100) or 0) / 1000 for p in (10, 50, 90)},
    'per_day': dict(sorted(__import__('collections').Counter(datetime.fromtimestamp(r[5] / 1000, VN).date().isoformat() for r in vm).items())),
    'per_hour_vn': dict(sorted(__import__('collections').Counter(datetime.fromtimestamp(r[5] / 1000, VN).hour for r in vm).items()))}

Path(__file__).with_name('results.json').write_text(json.dumps(out, ensure_ascii=False, indent=1, default=str))
print(json.dumps({k: out[k] for k in ('window_vn', 'plays_in_window', 'visitors_in_window', 'question_outcome_values', 'question_rows_with_nq', 'players_with_nq_and_questions', 'form_sd_log', 'after_error', 'versus_matches')}, ensure_ascii=False, default=str))
