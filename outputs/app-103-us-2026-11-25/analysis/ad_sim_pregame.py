"""Chạy thử cơ chế "quảng cáo trước ván kế tiếp" trên snapshot có sẵn (chỉ đọc, chỉ in số tổng hợp).
Dùng: python3 -I ad_sim_pregame.py /đường/dẫn/tuyệt/đối/latest.sqlite"""
import sqlite3, json, sys, datetime as dt
from collections import defaultdict
from pathlib import Path
con = sqlite3.connect(Path(sys.argv[1]).as_uri() + '?mode=ro', uri=True)
VN = dt.timezone(dt.timedelta(hours=7))
vnday = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
W0, W1 = dt.date(2026, 11, 12), dt.date(2026, 11, 25)
SOLO = ('sprint', 'blitz', 'tower')
tests = set(r[0] for r in con.execute("select identity from research_flags where is_test=1"))
rows = con.execute("""select visitor,user_id,session,type,mode,occurred,json_extract(data,'$.activeMs'),json_extract(data,'$.ms')
 from research_events where json_extract(source,'$.host')='app' order by visitor,occurred""")
first = {}; firstsess = {}; users = {}; days = defaultdict(set); ev = defaultdict(list)
for v, u, s, t, m, occ, am, ms in rows:
    if not v or occ is None: continue
    if v not in first: first[v] = occ; firstsess[v] = s
    if u: users[v] = u
    d = vnday(occ)
    if W0 <= d <= W1: days[v].add(d)
    if m in SOLO and t == 'start': ev[v].append((occ, 's', s, 0))
    elif m in SOLO and t == 'finish': ev[v].append((occ, 'f', s, (am or ms or 0)))
valid = [v for v in first if v not in tests and users.get(v) not in tests]
dau = sum(len(days[v]) for v in valid)
starts = sum(1 for v in valid for e in ev[v] if e[1] == 's' and W0 <= vnday(e[0]) <= W1)
# (tên): (ván tối thiểu từ quảng cáo trước, giây chơi tối thiểu từ quảng cáo trước, giây đồng hồ tối thiểu, trần/ngày)
CFG = {'Nhẹ: 3 ván + 3 phút chơi, trần 8': (3, 180, 120, 8),
       'Vừa: 2 ván + 2 phút chơi, trần 12': (2, 120, 90, 12),
       'Dày: 1 ván + 90 giây chơi, trần 20': (1, 90, 60, 20)}
out = {'dau': dau, 'solo_starts_per_dau': round(starts/dau, 2)}
for name, (g, play, wall, cap) in CFG.items():
    ads = defaultdict(int); playms_total = 0
    for v in valid:
        life = 0; since_g = 0; since_play = 0; last = None; today = None; cnt = 0; sess_started = set()
        for occ, k, s, ms in ev[v]:
            if k == 'f':
                life += 1; since_g += 1; since_play += ms/1000
                if W0 <= vnday(occ) <= W1: playms_total += ms
                continue
            d = vnday(occ)
            if d != today: today, cnt = d, 0
            first_in_session = s not in sess_started; sess_started.add(s)
            ok = (life >= 5 and s != firstsess[v] and not first_in_session and cnt < cap
                  and since_g >= g and since_play >= play and (last is None or occ - last >= wall*1000))
            if ok:
                last, since_g, since_play, cnt = occ, 0, 0, cnt + 1
                if W0 <= d <= W1: ads[(v, d)] += 1
    tot = sum(ads.values()); withad = len(ads)
    out[name] = {'ads_per_dau': round(tot/dau, 3), 'pct_dau_with_ad': round(100*withad/dau, 1),
                 'ads_per_day_among_those': round(tot/max(1, withad), 2),
                 'minutes_play_per_ad': round(playms_total/60000/max(1, tot), 1)}
print(json.dumps(out, ensure_ascii=False, indent=1))
