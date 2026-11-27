"""Có nên thêm bậc Nước Rút / Cháy Não? Chỉ in số tổng hợp, không in ID.
Chạy: python3 -I analyze.py work/analytics/latest.sqlite > aggregates.json
"""
import json, sqlite3, sys, statistics as st
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from pathlib import Path

VN = timezone(timedelta(hours=7))
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
q = lambda s, a=(): db.execute(s, a).fetchall()
out = {}

man = json.loads(q("select json from analytics_manifest")[0][0])
fmt = lambda ms: datetime.fromtimestamp(ms / 1000, VN).strftime('%d/%m/%Y %H:%M:%S VN')
out['manifest'] = {k: fmt(man[k]) for k in ('snapshotAt', 'lastReceivedAt')}

flags = {r[0] for r in q("select identity from research_flags where is_test=1")}
out['testFlags'] = len(flags)
def test_owner(o):
    return o is None or o.split(':', 1)[-1] in flags

V3 = 'sprint-mastery-v3'
now_ms = max(r[0] or 0 for r in q("select max(received) from research_events"))
DAY = 86400000

# ---------- Nước Rút v3 ----------
att = [r for r in q("select owner,tier,activated,finished_at,duration,passed,status,promoted_to,completed_now from sprint_mastery_attempts where version=?", (V3,)) if not test_owner(r[0])]
tiers = {}
for t in range(1, 6):
    rows = [r for r in att if r[1] == t and r[2]]
    fin = [r for r in rows if r[3] and r[4] is not None]
    owners = {r[0] for r in rows}
    up = {r[0] for r in rows if (r[7] and r[7] > t) or (t == 5 and r[8])}
    tiers[t] = dict(ownersStarted=len(owners), ticketsActivated=len(rows), ticketsFinished=len(fin),
                    passFinished=sum(1 for r in fin if r[5]),
                    medianSec=round(st.median(r[4] for r in fin) / 1000, 1) if fin else None,
                    ownersAdvancedOrCompleted=len(up))
out['sprintTiers'] = tiers

# Người chinh phục bậc 5 v3: thời điểm hoàn thành và hoạt động sau đó
comp = {}
for r in att:
    if r[1] == 5 and r[8] and r[3]:
        comp[r[0]] = min(comp.get(r[0], r[3]), r[3])
first_start = {}
for r in att:
    if r[2]:
        first_start[r[0]] = min(first_start.get(r[0], r[2]), r[2])
after = []
for o, t0 in comp.items():
    later = [r for r in att if r[0] == o and r[2] and r[2] > t0]
    days = {datetime.fromtimestamp(r[2] / 1000, VN).date() for r in later}
    after.append(dict(ticketsAfter=len(later), finishedAfter=sum(1 for r in later if r[3]),
                      activeDaysAfter=len(days),
                      lastPlayAgoDays=round((now_ms - max([r[2] for r in later] or [t0])) / DAY, 1),
                      minutesFirstStartToComplete=round((t0 - first_start[o]) / 60000, 1),
                      observedDays=round((now_ms - t0) / DAY, 1)))
cmp_by_week = defaultdict(int)
for t0 in comp.values():
    cmp_by_week[datetime.fromtimestamp(t0 / 1000, VN).strftime('%G-W%V')] += 1
out['sprintCompleted'] = dict(
    owners=len(comp),
    byIsoWeekVN=dict(sorted(cmp_by_week.items())),
    stillPlayingAfter=sum(1 for a in after if a['ticketsAfter'] > 0),
    playedWithin7dAfterAmongObserved7d=[sum(1 for a in after if a['observedDays'] >= 7 and a['ticketsAfter'] > 0),
                                        sum(1 for a in after if a['observedDays'] >= 7)],
    medianTicketsAfter=st.median([a['ticketsAfter'] for a in after]) if after else None,
    medianActiveDaysAfter=st.median([a['activeDaysAfter'] for a in after]) if after else None,
    medianMinutesStartToComplete=st.median([a['minutesFirstStartToComplete'] for a in after]) if after else None,
    lastPlayAgoDaysSorted=sorted(a['lastPlayAgoDays'] for a in after),
)
# Tier-5 v3 chưa xong: đang ở bậc 5, bao lâu
t5_open = {r[0] for r in att if r[1] == 5 and r[2]} - set(comp)
out['sprintTier5NotCompleted'] = len(t5_open)
# Tập trung ticket bậc 5
cnt = defaultdict(int)
for r in att:
    if r[1] == 5 and r[2]:
        cnt[r[0]] += 1
tops = sorted(cnt.values(), reverse=True)
out['sprintTier5TicketConcentrationTop3'] = [sum(tops[:3]), sum(tops)]

# ---------- Cháy Não b8 ----------
rows = q("""select visitor, play, occurred, data from research_events
            where mode='blitz' and type='finish'""")
plays = {}
for v, p, t, d in rows:
    if v in flags:
        continue
    try:
        j = json.loads(d)
    except Exception:
        continue
    if j.get('rules') != 'b8' or (j.get('ms') or 0) < 59000:
        continue  # chỉ ván b8 chạy đủ 60 giây
    key = (v, p)
    if key not in plays:
        plays[key] = (t, j.get('score') or 0, j.get('correct') or 0, j.get('level') or 0, j.get('wrong') or 0, j.get('skipped') or 0)
dev = defaultdict(list)
for (v, p), x in plays.items():
    dev[v].append(x)
for v in dev:
    dev[v].sort()
scores = sorted(x[1] for x in plays.values())
corr = sorted(x[2] for x in plays.values())
lvl = sorted(x[3] for x in plays.values())
pct = lambda a, p: a[min(len(a) - 1, int(p * len(a)))] if a else None
pb = sorted(max(x[1] for x in xs) for xs in dev.values())
pbc = sorted(max(x[2] for x in xs) for xs in dev.values())
n_by = [len(xs) for xs in dev.values()]
def share(th):
    return [sum(1 for n in n_by if n >= th), len(n_by)]
# Tiến bộ: thiết bị ≥10 ván — PB 5 ván đầu so với PB ván 6–10, và ván 11+
imp = []
for xs in dev.values():
    if len(xs) >= 10:
        a = max(x[1] for x in xs[:5]); b = max(x[1] for x in xs[5:10])
        imp.append(b / a if a else None)
imp = sorted(i for i in imp if i)
# Plateau ở người chơi nhiều: ≥20 ván, PB ván 1–10 vs PB ván 11+
plat = []
for xs in dev.values():
    if len(xs) >= 20:
        a = max(x[1] for x in xs[:10]); b = max(x[1] for x in xs[10:])
        plat.append(b > a)
# Số ngày khác nhau có ván Cháy Não
days = sorted(len({datetime.fromtimestamp(x[0] / 1000, VN).date() for x in xs}) for xs in dev.values())
out['blitz'] = dict(
    fullPlays=len(plays), devices=len(dev),
    score=dict(p10=pct(scores, .1), p50=pct(scores, .5), p90=pct(scores, .9), p99=pct(scores, .99), max=scores[-1] if scores else None),
    correct=dict(p50=pct(corr, .5), p90=pct(corr, .9), p99=pct(corr, .99), max=corr[-1] if corr else None),
    maxLevelReached=dict(p50=pct(lvl, .5), p90=pct(lvl, .9), p99=pct(lvl, .99), max=lvl[-1] if lvl else None),
    devicePB=dict(p50=pct(pb, .5), p90=pct(pb, .9), p99=pct(pb, .99)),
    devicePBcorrect=dict(p50=pct(pbc, .5), p90=pct(pbc, .9), p99=pct(pbc, .99)),
    devicesWithAtLeast=dict(n2=share(2), n5=share(5), n10=share(10), n20=share(20), n50=share(50)),
    devicesPlayedOn2PlusDays=[sum(1 for d in days if d >= 2), len(days)],
    devicesPlayedOn3PlusDays=[sum(1 for d in days if d >= 3), len(days)],
    pbRatioPlays6to10vsFirst5=dict(n=len(imp), p25=pct(imp, .25), p50=pct(imp, .5), p75=pct(imp, .75)),
    heavyPlayersStillImprovingAfter10=[sum(plat), len(plat)],
)
# So nhanh độ sâu Nước Rút (finish thiết bị, mọi bậc) cùng cách đếm
srows = q("select visitor, play, data from research_events where mode='sprint' and type='finish'")
sdev = defaultdict(set)
for v, p, d in srows:
    if v in flags:
        continue
    try:
        if json.loads(d).get('rules') != 's7':
            continue
    except Exception:
        continue
    sdev[v].add(p)
sn = [len(s) for s in sdev.values()]
out['sprintDepthSameMethod'] = dict(devices=len(sn), n5=sum(1 for n in sn if n >= 5), n10=sum(1 for n in sn if n >= 10), n20=sum(1 for n in sn if n >= 20))
print(json.dumps(out, ensure_ascii=False, indent=1, default=str))
