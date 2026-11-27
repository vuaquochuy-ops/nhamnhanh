"""Read-only (13/11/2026): D0 behaviours of web newcomers vs D1 return. Journey = Threads-post link -> first play Nuoc Rut (sprint).
Persons merged via in-app handoff. Aggregates only; correlation, not causation. Usage: python3 -I analyze_d0.py > aggregate_d0.json"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
W0, W1 = dt.date(2026, 10, 14), dt.date(2026, 11, 11)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed is not null and redeemed>0')}
P = lambda v: alias.get(v, v)
first = {}; days = collections.defaultdict(set); bad = set(qa); native = set(); links = collections.defaultdict(list)
plays = {}; ra = collections.defaultdict(list); dev = {}
q = "select visitor,user_id,type,occurred,play,mode,source,device,data from research_events where received<=? and occurred<=? and type in ('first_input','finish','quit','start','result_action','game_visit','mode_select')"
for v, u, t, o, p, mode, s, d, data in c.execute(q, (cut, cut)):
    if not v: continue
    k = P(v)
    if u in qa: bad.add(k); bad.add(v)
    if d and k not in dev: dev[k] = d
    j = None
    if t in ('finish', 'quit', 'result_action', 'game_visit') :
        try: j = json.loads(data)
        except Exception: j = {}
        if j.get('browser') == 'native': native.add(k)
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if s and s != '{}':
        try: sj = json.loads(s)
        except Exception: sj = {}
        kk = sj.get('medium') or sj.get('link')
        if kk: links[k].append((o, kk))
    if p and t in ('start', 'first_input', 'finish', 'quit'):
        x = plays.setdefault((k, p), dict(k=k, t=o, end=o, mode=mode, finish=False, ms=None, correct=0, wrong=0))
        x['t'] = min(x['t'], o); x['end'] = max(x['end'], o)
        if mode and not x['mode']: x['mode'] = mode
        if t == 'finish' and j is not None:
            x['finish'] = True; x['ms'] = j.get('ms'); x['correct'] = j.get('correct') or 0; x['wrong'] = j.get('wrong') or 0
    if t == 'result_action' and j is not None: ra[k].append((o, j.get('action') or j.get('result') or 'unknown'))
vp = collections.defaultdict(list)
for x in plays.values(): vp[x['k']].append(x)
for k in vp: vp[k].sort(key=lambda x: x['t'])
def link_fam(k):
    f = first[k]; ks = [x for o, x in links.get(k, []) if f-86400000 <= o <= f+86400000]
    if any('invite' in x for x in ks): return 'invite'
    if not ks: return 'none'
    return 'threads' if any(x.startswith('thread') or x in ('donham', 'trang', 'james', 'james1') for x in ks) else 'other'
ret = lambda k: D(first[k])+dt.timedelta(days=1) in days[k]
cohort = [k for k in first if k not in bad and k not in native and W0 <= D(first[k]) <= W1 and (TODAY-D(first[k])).days >= 2 and vp.get(k)]
d0 = lambda k: [x for x in vp[k] if D(x['t']) == D(first[k])]
def tab(ks, f, order=None):
    g = collections.defaultdict(list)
    for k in ks: g[f(k)].append(k)
    keys = order or sorted(g, key=lambda x: -len(g[x]))
    return {str(x): dict(n=len(g[x]), pct_of_group=pct(len(g[x]), len(ks)), D1=pct(sum(ret(k) for k in g[x]), len(g[x]))) for x in keys if x in g}
def feats(ks):
    o = {}
    def first_play(k): return vp[k][0]
    o['first_play_finished'] = tab(ks, lambda k: first_play(k)['finish'])
    fin = [k for k in ks if first_play(k)['finish'] and first_play(k)['mode'] == 'sprint' and first_play(k)['ms']]
    def tb(k):
        s = first_play(k)['ms']/1000; return '<40s' if s < 40 else '40-55s' if s < 55 else '55-75s' if s < 75 else '75s+'
    o['sprint_first_finish_time'] = tab(fin, tb, ['<40s', '40-55s', '55-75s', '75s+'])
    o['sprint_first_finish_wrong'] = tab(fin, lambda k: '0' if first_play(k)['wrong'] == 0 else '1-2' if first_play(k)['wrong'] <= 2 else '3+', ['0', '1-2', '3+'])
    def replay(k):
        p = vp[k]; return 'replay<=2min' if len(p) > 1 and p[1]['t']-p[0]['end'] <= 120000 else 'no_fast_replay'
    o['replay_after_first_play'] = tab(ks, replay)
    def n15(k):
        t0 = vp[k][0]['t']; n = sum(x['finish'] and x['t']-t0 <= 900000 for x in vp[k]); return '0-1' if n <= 1 else '2' if n == 2 else '3' if n == 3 else '4+'
    o['finished_plays_in_first_15min'] = tab(ks, n15, ['0-1', '2', '3', '4+'])
    def modes(k): return len({x['mode'] for x in d0(k) if x['finish'] and x['mode']})
    o['modes_finished_day0'] = tab(ks, lambda k: min(modes(k), 3), [0, 1, 2, 3])
    def sessions(k):
        ts = [x['t'] for x in d0(k)]; n = 1
        for a, b in zip(ts, ts[1:]):
            if b-a >= 1800000: n += 1
        return min(n, 3)
    o['sessions_day0'] = tab(ks, sessions, [1, 2, 3])
    o['hour_first_input'] = tab(ks, lambda k: dt.datetime.fromtimestamp(first[k]/1000, VN).hour//6*6, [0, 6, 12, 18])
    o['device'] = tab(ks, lambda k: dev.get(k, '?'))
    def firstra(k):
        a = [x for t, x in sorted(ra[k]) if t >= first[k]]; return a[0] if a else 'none'
    o['first_result_action'] = tab(ks, firstra)
    def improved(k):
        f = [x for x in d0(k) if x['finish'] and x['mode'] == 'sprint' and x['ms']]
        if len(f) < 2: return 'n/a_<2_sprint'
        return 'beat_first' if min(x['ms'] for x in f[1:]) < f[0]['ms'] else 'not_beat'
    o['sprint_beat_own_first_time_day0'] = tab(ks, improved)
    return o
journey = [k for k in cohort if link_fam(k) == 'threads' and vp[k][0]['mode'] == 'sprint']
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)],
           journey_threads_to_sprint=dict(n=len(journey), D1=pct(sum(ret(k) for k in journey), len(journey)), features=feats(journey)),
           all_web=dict(n=len(cohort), D1=pct(sum(ret(k) for k in cohort), len(cohort))))
print(json.dumps(out, ensure_ascii=False, indent=1))
