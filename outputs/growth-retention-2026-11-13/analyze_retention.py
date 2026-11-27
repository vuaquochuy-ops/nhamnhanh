"""Read-only retention diagnosis (13/11/2026). Aggregates only, no identifiers written. Visitor != person.
Cohort = first first_input ever on VN day 04/11..11/11 (inApp label exists from 03/11; D1 observable).
Segments: native / in-app (by inApp or browserContext) / browser label / unlabeled 'other'.
Usage: python3 -I analyze_retention.py > aggregate_retention.json
"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); W0, W1 = dt.date(2026, 11, 4), dt.date(2026, 11, 11)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
pct = lambda a, b: round(100*a/b, 1) if b else None

# ---- pass 1: first first_input ever per visitor + QA
first = {}; bad = set(qa)
for v, u, o in c.execute("select visitor,user_id,occurred from research_events where type='first_input' and received<=? and occurred<=?", (cut, cut)):
    if not v: continue
    if u in qa: bad.add(v)
    if v not in first or o < first[v]: first[v] = o
cohort = {v for v, o in first.items() if v not in bad and W0 <= D(o) <= W1}

# ---- pass 2: all events of interest
TYPES = ('game_visit','screen_view','mode_select','visit','start','first_input','first_submit','finish','quit','result_view','result_action','room_join','group_flow','versus_invite','page_exit','client_error','session_end','heartbeat')
env = {}; seen = {}; days = collections.defaultdict(set); src = collections.defaultdict(list)
plays = {}; ev = collections.defaultdict(list)
q = f"select visitor,user_id,type,occurred,play,mode,source,device,data from research_events where received<=? and occurred<=? and type in ({','.join('?'*len(TYPES))})"
for v, u, t, o, p, mode, s, dev, data in c.execute(q, (cut, cut)+TYPES):
    if not v: continue
    if u in qa: bad.add(v)
    if v not in seen or o < seen[v]: seen[v] = o
    if t == 'first_input': days[v].add(D(o))
    try: j = json.loads(data) if data else {}
    except Exception: j = {}
    b = j.get('browser')
    if b and (v not in env or o < env[v]['t']):
        env[v] = dict(t=o, browser=b, inApp=j.get('inApp'), ctx=j.get('browserContext'), dev=dev, app=j.get('app'), disp=j.get('displayMode'))
    if s and s != '{}':
        try: sj = json.loads(s)
        except Exception: sj = {}
        k = sj.get('medium') or ('link:'+sj['link'][:6] if 'link' in sj else None)
        if k: src[v].append((o, k, sj.get('campaign')))
    if t == 'mode_select' and j.get('entry'): ev[v].append((o, 'entry', j.get('entry')))
    if t in ('room_join','result_view','result_action','page_exit','client_error','session_end'): ev[v].append((o, t, j.get('result') or j.get('action') or j.get('reason')))
    if t == 'group_flow': ev[v].append((o, 'group', j.get('groupAction')))
    if t == 'versus_invite': ev[v].append((o, 'vinv', j.get('action')))
    if p and t in ('start','first_input','first_submit','finish','quit','heartbeat'):
        x = plays.setdefault((v, p), dict(v=v, t=o, mode=mode, start=False, input=False, submit=False, finish=False, quit=None, correct=0, wrong=0, active=0, end=o))
        x['t'] = min(x['t'], o); x['end'] = max(x['end'], o)
        if mode and not x['mode']: x['mode'] = mode
        if t == 'start': x['start'] = True
        if t == 'first_input': x['input'] = True
        if t == 'first_submit': x['submit'] = True
        if t == 'finish': x['finish'] = True
        if t == 'quit': x['quit'] = j.get('reason') or 'unknown'
        for k, f in (('correct','correct'),('wrong','wrong'),('active','activeMs')):
            val = j.get(f)
            if isinstance(val, (int, float)) and 0 <= val < 86400000: x[k] = max(x[k], val)
bad_all = bad
vplays = collections.defaultdict(list)
for x in plays.values():
    if x['v'] in cohort and x['v'] not in bad_all: vplays[x['v']].append(x)
for v in vplays: vplays[v].sort(key=lambda x: x['t'])

def seg(v):
    e = env.get(v)
    if not e: return 'unknown-env'
    if e['browser'] == 'native': return 'native'
    ia, cx = e['inApp'], e['ctx'] or ''
    if ia in ('threads','facebook','zalo','instagram'): return 'inapp-'+ia
    if ia or cx.startswith('inapp') or cx in ('android-webview',): return 'inapp-other'
    if cx == 'standalone' or e['disp'] == 'standalone': return 'web-pwa'
    return 'web-'+e['browser']+('-unlabeled' if e['browser'] == 'other' else '')
def entry(v):
    es = [x for o, k, x in sorted(ev[v]) if k == 'entry']; return es[0] if es else 'none'
def medium(v):
    f = first[v]; ks = [(k, cp) for o, k, cp in src.get(v, []) if f-86400000 <= o <= f+86400000]
    if any('invite' in k for k, _ in ks): return [k for k, _ in ks if 'invite' in k][0]
    if any(k.startswith('link:thread') for k, _ in ks): return 'threads-link'
    if ks: return 'other-link'
    return 'none'
def ret(v, k): return D(first[v])+dt.timedelta(days=k) in days[v]
def okD(v, k): return (TODAY-D(first[v])).days >= k+1

def stats(vs):
    r = {}; r['n'] = len(vs)
    for k in (1, 3):
        e = [v for v in vs if okD(v, k)]; r[f'D{k}'] = dict(n=len(e), ret=sum(ret(v, k) for v in e), pct=pct(sum(ret(v, k) for v in e), len(e)))
    fp = [vplays[v][0] for v in vs if vplays.get(v)]
    r['first_play'] = dict(n=len(fp), finish_pct=pct(sum(x['finish'] for x in fp), len(fp)), quit_pct=pct(sum(bool(x['quit']) and not x['finish'] for x in fp), len(fp)),
        no_end_pct=pct(sum(not x['finish'] and not x['quit'] for x in fp), len(fp)), correct_med=statistics.median([x['correct'] for x in fp]) if fp else None,
        active_s_med=round(statistics.median([x['active'] for x in fp])/1000, 1) if fp else None)
    d1v = [v for v in vs if okD(v, 1) and vplays.get(v)]
    fin = [v for v in d1v if vplays[v][0]['finish']]; nof = [v for v in d1v if not vplays[v][0]['finish']]
    r['D1_if_first_play_finished'] = dict(n=len(fin), pct=pct(sum(ret(v, 1) for v in fin), len(fin)))
    r['D1_if_first_play_not_finished'] = dict(n=len(nof), pct=pct(sum(ret(v, 1) for v in nof), len(nof)))
    day1 = lambda v: sum(D(x['t']) == D(first[v]) and x['finish'] for x in vplays.get(v, []))
    r['finished_ge1_day1_pct'] = pct(sum(day1(v) >= 1 for v in vs), len(vs)); r['finished_ge2_day1_pct'] = pct(sum(day1(v) >= 2 for v in vs), len(vs))
    allp = [x for v in vs for x in vplays.get(v, [])]
    r['all_plays_finish_pct'] = dict(n=len(allp), pct=pct(sum(x['finish'] for x in allp), len(allp)))
    r['device_mobile_pct'] = pct(sum((env.get(v) or {}).get('dev') == 'mobile' for v in vs), len(vs))
    cm = collections.Counter(entry(v) for v in vs); r['entry'] = dict(cm)
    r['medium'] = dict(collections.Counter(medium(v) for v in vs))
    r['first_mode'] = dict(collections.Counter((vplays[v][0]['mode'] or '?') for v in vs if vplays.get(v)))
    return r

out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000, VN).isoformat(),
           window=[str(W0), str(W1)], excluded_identities=len(bad_all), cohort_n=len(cohort), unit='visitor')
segs = collections.defaultdict(list)
for v in cohort:
    if v not in bad_all: segs[seg(v)].append(v)
out['by_segment'] = {k: stats(vs) for k, vs in sorted(segs.items(), key=lambda kv: -len(kv[1]))}
web = [v for v in cohort if v not in bad_all and seg(v) != 'native']
out['web_all'] = stats(web)
out['native_all'] = stats(segs.get('native', []))
# web: other-unlabeled cross-tabs
ou = segs.get('web-other-unlabeled', [])
def crosstab(vs, f):
    g = collections.defaultdict(list)
    for v in vs: g[f(v)].append(v)
    return {k: dict(n=len(x), D1=pct(sum(ret(v, 1) for v in x if okD(v, 1)), sum(okD(v, 1) for v in x))) for k, x in sorted(g.items(), key=lambda kv: -len(kv[1]))}
hr = lambda v: (D(first[v]) and dt.datetime.fromtimestamp(first[v]/1000, VN).hour)//6*6
for name, vs in (('other_unlabeled', ou), ('web_all', web)):
    out['crosstab_'+name] = dict(
        by_entry=crosstab(vs, entry), by_medium=crosstab(vs, medium), by_device=crosstab(vs, lambda v: (env.get(v) or {}).get('dev')),
        by_app=crosstab(vs, lambda v: (env.get(v) or {}).get('app')), by_hour6=crosstab(vs, hr),
        by_first_mode=crosstab(vs, lambda v: (vplays[v][0]['mode'] if vplays.get(v) else '?')))
# entry x segment for web
out['entry_by_segment'] = {k: crosstab(vs, entry) for k, vs in segs.items() if k != 'native'}
# arrival funnel (any visitor first seen in window, web only), by segment: reached first_input?
arr = collections.defaultdict(lambda: [0, 0, 0])
for v, o in seen.items():
    if v in bad_all or not (W0 <= D(o) <= W1): continue
    s = seg(v)
    if s == 'native': continue
    arr[s][0] += 1; arr[s][1] += v in first; arr[s][2] += any(x[1] == 'result_view' for x in ev.get(v, []))
out['arrival_to_first_input'] = {k: dict(arrived=a, first_input=b, pct=pct(b, a)) for k, (a, b, _) in sorted(arr.items(), key=lambda kv: -kv[1][0])}
# quit reasons first play unfinished, native vs web
qr = {}
for name, vs in (('native', segs.get('native', [])), ('web_other_unlabeled', ou), ('web_inapp', [v for k, x in segs.items() if k.startswith('inapp') for v in x]), ('web_chrome_safari', segs.get('web-chrome', [])+segs.get('web-safari', []))):
    fp = [vplays[v][0] for v in vs if vplays.get(v) and not vplays[v][0]['finish']]
    qr[name] = dict(n_unfinished=len(fp), reason=dict(collections.Counter(x['quit'] or 'none' for x in fp)),
        correct_at_end=dict(collections.Counter(min(x['correct'], 20)//5*5 for x in fp)), by_mode=dict(collections.Counter(x['mode'] or '?' for x in fp)))
out['first_play_unfinished'] = qr
# invited funnel (new visitors with invite source), web
inv = {}
for kind in ('group_invite', 'versus_invite'):
    vs = [v for v in cohort if v not in bad_all and medium(v) == kind]
    # include invite arrivals that never played: seen in window with an invite source
    arrivals = [v for v, o in seen.items() if v not in bad_all and W0 <= D(o) <= W1 and any(k == kind for _, k, _ in src.get(v, [])) and seg(v) != 'native']
    inv[kind] = dict(arrived_visitors=len(arrivals),
        joined_room=sum(any(x[1] == 'room_join' or (x[1] == 'group' and x[2] == 'joined') or (x[1] == 'vinv' and x[2] == 'invite_join_ok') for x in ev[v]) for v in arrivals),
        join_failed_any=sum(any(x[1] == 'vinv' and x[2] == 'invite_join_failed' for x in ev[v]) for v in arrivals),
        first_input_ever=sum(v in first for v in arrivals),
        cohort_new=len(vs), cohort_stats=stats(vs) if vs else None,
        group_actions=dict(collections.Counter(x[2] for v in arrivals for x in ev[v] if x[1] in ('group', 'vinv'))))
out['invited'] = inv
print(json.dumps(out, ensure_ascii=False, indent=1))
