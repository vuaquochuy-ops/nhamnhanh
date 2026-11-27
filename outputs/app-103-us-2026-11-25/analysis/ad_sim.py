import sqlite3, json, sys, datetime as dt
from collections import defaultdict
from pathlib import Path
DB = Path(sys.argv[1])
con = sqlite3.connect(DB.as_uri() + '?mode=ro', uri=True)
VN = dt.timezone(dt.timedelta(hours=7))
def vnday(ms): return dt.datetime.fromtimestamp(ms/1000, VN).date()
W0 = dt.date(2026, 11, 12); W1 = dt.date(2026, 11, 25)  # 14 ngày VN đủ
SOLO = ('sprint', 'blitz', 'tower')
LEAVE = ('menu', 'leaderboard', 'account')

tests = set(r[0] for r in con.execute("select identity from research_flags where is_test=1"))
rows = con.execute("""
 select visitor, user_id, type, mode, occurred, json_extract(data,'$.action')
 from research_events
 where json_extract(source,'$.host')='app'
 order by visitor, occurred""")
first = {}; ev = defaultdict(list); days = defaultdict(set); users = {}
for v, u, t, m, occ, act in rows:
    if not v or occ is None: continue
    if v not in first: first[v] = occ
    if u: users[v] = u
    d = vnday(occ)
    if W0 <= d <= W1: days[v].add(d)
    if t == 'finish' and m in SOLO: ev[v].append((occ, 'f', m))
    elif t == 'result_action' and m in SOLO and act in LEAVE: ev[v].append((occ, 'l', act))
    elif t == 'result_action' and m in SOLO and act == 'retry': ev[v].append((occ, 'r', act))
valid = {v for v in first if v not in tests and users.get(v) not in tests}

RULES = {'13/11 (4 ván,180s,6)': (4, 180, 6), 'Nới 1 (3 ván,120s,8)': (3, 120, 8), 'Nới 2 (2 ván,90s,10)': (2, 90, 10)}
dau = sum(len(days[v]) for v in valid)
out = {'dau_visitor_days': dau, 'visitors_active': sum(1 for v in valid if days[v])}
# hành vi
fin_day = defaultdict(int); leave_day = defaultdict(int); retry_day = defaultdict(int); elig_days = 0
for v in valid:
    for occ, k, _ in ev[v]:
        d = vnday(occ)
        if not (W0 <= d <= W1): continue
        key = (v, d)
        if k == 'f': fin_day[key] += 1
        elif k == 'l': leave_day[key] += 1
        else: retry_day[key] += 1
vd = [(v, d) for v in valid for d in days[v]]
out['finish_per_dau'] = round(sum(fin_day.values()) / dau, 2)
out['leave_per_dau'] = round(sum(leave_day.values()) / dau, 2)
out['retry_per_dau'] = round(sum(retry_day.values()) / dau, 2)
fl = sorted(fin_day.get(k, 0) for k in vd)
out['finish_median_per_dau'] = fl[len(fl)//2]
out['dau_zero_finish_pct'] = round(100 * sum(1 for x in fl if x == 0) / len(fl), 1)
for name, (gap, cool, cap) in RULES.items():
    ads = defaultdict(int)
    for v in valid:
        n = 0; last = None; since = 0; today = None; cnt = 0
        for occ, k, _ in ev[v]:
            if k == 'f': n += 1; since += 1; continue
            if k != 'l': continue
            d = vnday(occ)
            if d != today: today, cnt = d, 0
            ok = n >= 5 and occ - first[v] >= 86400000 and cnt < cap and (last is None or (occ - last >= cool*1000 and since >= gap))
            if ok:
                last, since, cnt = occ, 0, cnt + 1
                if W0 <= d <= W1: ads[(v, d)] += 1
    tot = sum(ads.values())
    out[name] = {'ads_per_dau_all': round(tot / dau, 3),
                 'pct_dau_with_ad': round(100 * sum(1 for k in vd if ads.get(k)) / dau, 1),
                 'ads_per_day_among_those': round(tot / max(1, sum(1 for k in vd if ads.get(k))), 2)}
print(json.dumps(out, ensure_ascii=False, indent=1))
