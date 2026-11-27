"""Read-only (13/11/2026). Tests Huy's hypotheses with existing data. Aggregates only; correlation unless stated.
A. Sprint rules timeline (s6 -> s7 on 16/10 with 5-tier mastery): D1/D7 of newcomers whose first play is Sprint, by rules.
B. First mode Sprint vs Blitz by entry (automatic/manual) and link family.
C. Is Sprint first play 'endless'? quit point and duration.
D. Early rhythm (fast clean first 5 answers) vs D1, controlling overall skill (finish-time tercile).
E. Challenge: players near the tier-2 threshold (best Sprint 43-47 s in a day), promoted vs not -> next-day return, active days next 7.
Usage: python3 -I analyze_difficulty.py > aggregate_difficulty.json"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
W0, W1 = dt.date(2026, 10, 8), dt.date(2026, 11, 11)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed is not null and redeemed>0')}
P = lambda v: alias.get(v, v)
first = {}; days = collections.defaultdict(set); bad = set(qa); native = set(); links = collections.defaultdict(list); entry = {}
plays = {}; early = {}; promote = collections.defaultdict(list)
q = ("select visitor,user_id,type,occurred,play,mode,source,data from research_events where received<=? and occurred<=? and type in "
     "('first_input','start','finish','quit','mode_select','combo_reach','mastery_promote','game_visit','heartbeat')")
for v, u, t, o, p, mode, s, data in c.execute(q, (cut, cut)):
    if not v: continue
    k = P(v)
    if u in qa: bad.add(k); bad.add(v)
    if t == 'game_visit':
        if '"browser":"native"' in (data or ''): native.add(k)
        continue
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if s and s != '{}':
        try: sj = json.loads(s); kk = sj.get('medium') or sj.get('link')
        except Exception: kk = None
        if kk: links[k].append((o, kk))
    if t == 'mode_select':
        try: e = json.loads(data).get('entry')
        except Exception: e = None
        if e and (k not in entry or o < entry[k][0]): entry[k] = (o, e)
        continue
    if t == 'mastery_promote':
        try: promote[k].append((o, json.loads(data).get('sprintTier')))
        except Exception: pass
        continue
    if not p: continue
    if t == 'combo_reach':
        try: j = json.loads(data)
        except Exception: continue
        key = (k, p)
        if key not in early or o < early[key][0]: early[key] = (o, j.get('correct'), j.get('ms'), j.get('combo'))
        continue
    x = plays.setdefault((k, p), dict(k=k, t=o, end=o, mode=mode, finish=False, ms=None, wrong=0, correct=0, rules=None, tier=None, quit=None, last_correct=0))
    x['t'] = min(x['t'], o); x['end'] = max(x['end'], o)
    if mode and not x['mode']: x['mode'] = mode
    if t in ('finish', 'quit', 'heartbeat', 'first_input', 'start'):
        try: j = json.loads(data)
        except Exception: j = {}
        if j.get('rules') and not x['rules']: x['rules'] = j.get('rules')
        if isinstance(j.get('correct'), int): x['last_correct'] = max(x['last_correct'], j['correct'])
        if t == 'finish':
            x['finish'] = True; x['ms'] = j.get('ms'); x['wrong'] = j.get('wrong') or 0; x['correct'] = j.get('correct') or 0; x['tier'] = j.get('sprintTier')
        if t == 'quit': x['quit'] = j.get('reason') or 'unknown'
vp = collections.defaultdict(list)
for (k, p), x in plays.items(): x['pid'] = p; vp[k].append(x)
for k in vp: vp[k].sort(key=lambda x: x['t'])
okD = lambda k, n: (TODAY-D(first[k])).days >= n+1
ret = lambda k, n=1: D(first[k])+dt.timedelta(days=n) in days[k]
def fam(k):
    f = first[k]; ks = [x for o, x in links.get(k, []) if f-86400000 <= o <= f+86400000]
    if any('invite' in x for x in ks): return 'invite'
    if not ks: return 'none'
    return 'threads' if any(x.startswith('thread') or x in ('donham', 'trang', 'james', 'james1') for x in ks) else 'other'
web = [k for k in first if k not in bad and k not in native and W0 <= D(first[k]) <= W1 and okD(k, 1) and vp.get(k)]
def rate(ks, n=1):
    e = [k for k in ks if okD(k, n)]; return dict(n=len(e), pct=pct(sum(ret(k, n) for k in e), len(e)))
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)], web_newcomers=len(web))
# A
A = collections.defaultdict(list)
for k in web:
    p0 = vp[k][0]
    if p0['mode'] == 'sprint': A[p0['rules'] or '?'].append(k)
out['A_sprint_first_by_rules'] = {r: dict(n=len(ks), first_day=str(min(D(first[k]) for k in ks)), last_day=str(max(D(first[k]) for k in ks)),
    D1=rate(ks, 1), D7=rate(ks, 7), D1_threads=rate([k for k in ks if fam(k) == 'threads'], 1), D1_non_threads=rate([k for k in ks if fam(k) != 'threads'], 1)) for r, ks in A.items() if len(ks) >= 20}
# A2: same window around the switch, excluding the 14/10 burst day
win = lambda lo, hi: [k for k in web if vp[k][0]['mode'] == 'sprint' and lo <= D(first[k]) <= hi]
out['A_window_15_10_vs_16_20_10'] = dict(s6_15_10=rate(win(dt.date(2026, 10, 15), dt.date(2026, 10, 15))), s7_16_20_10=rate(win(dt.date(2026, 10, 16), dt.date(2026, 10, 20))),
    s6_14_15_D7=rate(win(dt.date(2026, 10, 14), dt.date(2026, 10, 15)), 7), s7_16_20_D7=rate(win(dt.date(2026, 10, 16), dt.date(2026, 10, 20)), 7))
# B
B = collections.defaultdict(list)
for k in web:
    p0 = vp[k][0]
    if p0['mode'] in ('sprint', 'blitz'):
        B[(p0['mode'], entry.get(k, (0, 'none'))[1], fam(k))].append(k)
out['B_first_mode_entry_source'] = {f'{a}|{b}|{c_}': dict(n=len(ks), D1=pct(sum(ret(k) for k in ks), len(ks))) for (a, b, c_), ks in sorted(B.items(), key=lambda kv: -len(kv[1])) if len(ks) >= 30}
# C
sp = [vp[k][0] for k in web if vp[k][0]['mode'] == 'sprint']; bl = [vp[k][0] for k in web if vp[k][0]['mode'] == 'blitz']
unf = [x for x in sp if not x['finish']]
dur = lambda xs: statistics.median([(x['end']-x['t'])/1000 for x in xs]) if xs else None
out['C_first_play_length'] = dict(sprint_n=len(sp), sprint_finished_pct=pct(len(sp)-len(unf), len(sp)), sprint_finished_median_s=dur([x for x in sp if x['finish']]),
    sprint_unfinished_median_s=dur(unf), blitz_n=len(bl), blitz_finished_pct=pct(sum(x['finish'] for x in bl), len(bl)), blitz_median_s=dur(bl),
    sprint_unfinished_correct_at_stop=dict(collections.Counter(min(x['last_correct'], 19)//5*5 for x in unf)),
    sprint_unfinished_reason=dict(collections.Counter(x['quit'] or 'none' for x in unf)))
# D
fs = [(k, vp[k][0]) for k in web if vp[k][0]['mode'] == 'sprint' and vp[k][0]['finish'] and vp[k][0]['ms']]
ms_sorted = sorted(x['ms'] for _, x in fs); t1, t2 = ms_sorted[len(ms_sorted)//3], ms_sorted[2*len(ms_sorted)//3]
skill = lambda x: 'fast' if x['ms'] < t1 else 'mid' if x['ms'] < t2 else 'slow'
def start_kind(k, x):
    e = early.get((k, x['pid']))
    if not e or e[1] != 5 or e[3] != 5 or not e[2]: return 'error_in_first5', None
    return 'clean', e[2]
grp = collections.defaultdict(list)
for k, x in fs:
    kind, t5 = start_kind(k, x); grp[skill(x)].append((k, x, kind, t5))
D_ = {}
for s, rows in grp.items():
    clean = [r for r in rows if r[2] == 'clean']; med = statistics.median([r[3] for r in clean]) if clean else 0
    parts = dict(error_in_first5=[r for r in rows if r[2] != 'clean'], clean_fast_start=[r for r in clean if r[3] < med], clean_slow_start=[r for r in clean if r[3] >= med])
    D_[s] = dict(tercile_ms=[t1, t2], median_t5_ms_clean=med, **{n: dict(n=len(v), D1=pct(sum(ret(r[0]) for r in v), len(v)),
        replay_2min=pct(sum(len(vp[r[0]]) > 1 and vp[r[0]][1]['t']-r[1]['end'] <= 120000 for r in v), len(v))) for n, v in parts.items()})
out['D_early_rhythm_by_skill'] = D_
# E
E = dict(promoted=[], not_promoted=[])
for k, ps in vp.items():
    if k in bad or k not in first: continue
    byday = collections.defaultdict(list)
    for x in ps:
        if x['mode'] == 'sprint' and x['finish'] and x['ms'] and (x['tier'] in (None, 1)) and x['rules'] == 's7': byday[D(x['t'])].append(x['ms'])
    for d in sorted(byday):
        if (TODAY-d).days < 8: break
        best = min(byday[d])/1000
        if 43 <= best <= 47:
            pr = any(D(o) == d and tier == 2 for o, tier in promote.get(k, []))
            nxt = d+dt.timedelta(days=1)
            act7 = len({dd for dd in days[k] if d < dd <= d+dt.timedelta(days=7)})
            E['promoted' if pr else 'not_promoted'].append((nxt in days[k], act7, best))
            break
out['E_near_tier2_threshold'] = {g: dict(n=len(v), next_day_return=pct(sum(a for a, _, _ in v), len(v)), mean_active_days_next7=round(statistics.mean([b for _, b, _ in v]), 2) if v else None,
    median_best_s=round(statistics.median([c_ for _, _, c_ in v]), 1) if v else None) for g, v in E.items()}
print(json.dumps(out, ensure_ascii=False, indent=1))
