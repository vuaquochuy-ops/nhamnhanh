"""Read-only (13/11/2026): does accuracy in the FIRST Nuoc Rut play relate to D1, separately from speed?
Web newcomers 08/10-11/11 whose first play is Sprint. Speed = finish ms minus time penalties (raw answering speed).
Aggregates only; correlation. Usage: python3 -I analyze_accuracy.py > aggregate_accuracy.json"""
import sqlite3, json, re, datetime as dt, collections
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
first = {}; days = collections.defaultdict(set); bad = set(qa); native = set(); entry = {}; plays = {}
q = ("select visitor,user_id,type,occurred,play,mode,data from research_events where received<=? and occurred<=? and type in "
     "('first_input','start','finish','quit','heartbeat','mode_select','game_visit')")
for v, u, t, o, p, mode, data in c.execute(q, (cut, cut)):
    if not v: continue
    k = P(v)
    if u in qa: bad.add(k); bad.add(v)
    if t == 'game_visit':
        if '"browser":"native"' in (data or ''): native.add(k)
        continue
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if t == 'mode_select':
        try: e = json.loads(data).get('entry')
        except Exception: e = None
        if e and (k not in entry or o < entry[k][0]): entry[k] = (o, e)
        continue
    if not p: continue
    x = plays.setdefault((k, p), dict(k=k, t=o, mode=mode, finish=False, ms=None, wrong=0, correct=0, penalty=None, skipped=0))
    x['t'] = min(x['t'], o)
    if mode and not x['mode']: x['mode'] = mode
    try: j = json.loads(data)
    except Exception: j = {}
    if isinstance(j.get('correct'), int): x['correct'] = max(x['correct'], j['correct'])
    if isinstance(j.get('wrong'), int): x['wrong'] = max(x['wrong'], j['wrong'])
    if t == 'finish':
        x['finish'] = True; x['ms'] = j.get('ms'); x['penalty'] = j.get('penalty'); x['skipped'] = j.get('skipped') or 0
vp = collections.defaultdict(list)
for x in plays.values(): vp[x['k']].append(x)
for k in vp: vp[k].sort(key=lambda x: x['t'])
ret = lambda k: D(first[k])+dt.timedelta(days=1) in days[k]
ks = [k for k in first if k not in bad and k not in native and W0 <= D(first[k]) <= W1 and (TODAY-D(first[k])).days >= 2 and vp.get(k) and vp[k][0]['mode'] == 'sprint']
def raw_s(x):
    pen = x['penalty'] if isinstance(x['penalty'], (int, float)) else 2000*x['wrong']+3000*x['skipped']
    return (x['ms']-pen)/1000
wb = lambda w: '0' if w == 0 else '1' if w == 1 else '2' if w == 2 else '3-4' if w <= 4 else '5+'
ORDER = ['0', '1', '2', '3-4', '5+']
def tab(rows, f, order):
    g = collections.defaultdict(list)
    for r in rows: g[f(r)].append(r)
    return {o: dict(n=len(g[o]), D1=pct(sum(ret(k) for k, _ in g[o]), len(g[o]))) for o in order if o in g}
fin = [(k, vp[k][0]) for k in ks if vp[k][0]['finish'] and vp[k][0]['ms']]
raws = sorted(raw_s(x) for _, x in fin); t1, t2 = raws[len(raws)//3], raws[2*len(raws)//3]
sp = lambda x: 'fast' if raw_s(x) < t1 else 'mid' if raw_s(x) < t2 else 'slow'
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)], n_first_sprint=len(ks), n_finished=len(fin),
           raw_speed_tercile_cut_s=[round(t1, 1), round(t2, 1)])
out['finished_wrong_all'] = tab(fin, lambda r: wb(r[1]['wrong']), ORDER)
out['finished_wrong_by_raw_speed'] = {s: tab([r for r in fin if sp(r[1]) == s], lambda r: wb(r[1]['wrong']), ORDER) for s in ('fast', 'mid', 'slow')}
out['finished_speed_by_wrong_low_high'] = {s: dict(low_0_1=tab([r for r in fin if sp(r[1]) == s and r[1]['wrong'] <= 1], lambda r: 'x', ['x']).get('x'),
                                                   high_3plus=tab([r for r in fin if sp(r[1]) == s and r[1]['wrong'] >= 3], lambda r: 'x', ['x']).get('x')) for s in ('fast', 'mid', 'slow')}
# entry split (automatic = dropped by link)
for e in ('automatic', 'manual'):
    rows = [r for r in fin if entry.get(r[0], (0, 'none'))[1] == e]
    out[f'finished_wrong_{e}'] = tab(rows, lambda r: wb(r[1]['wrong']), ORDER)
# unfinished: error share before stopping
unf = [(k, vp[k][0]) for k in ks if not vp[k][0]['finish']]
def acc(x):
    n = x['correct']+x['wrong']
    if n == 0: return 'no_answer'
    r = x['wrong']/n
    return 'err<15%' if r < .15 else 'err15-35%' if r < .35 else 'err35%+'
out['unfinished_by_error_share'] = tab(unf, lambda r: acc(r[1]), ['no_answer', 'err<15%', 'err15-35%', 'err35%+'])
out['unfinished_by_error_share_automatic'] = tab([r for r in unf if entry.get(r[0], (0, 'none'))[1] == 'automatic'], lambda r: acc(r[1]), ['no_answer', 'err<15%', 'err15-35%', 'err35%+'])
print(json.dumps(out, ensure_ascii=False, indent=1))
