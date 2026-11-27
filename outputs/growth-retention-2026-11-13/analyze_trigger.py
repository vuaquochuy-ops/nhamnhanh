"""Read-only (13/11/2026): what in the FIRST game's result screen precedes an immediate replay (trigger candidates)?
Newcomers web, first play = sprint or blitz, result_view fields (roastId, goalNear, behindPct, recordStatus, titleUp...) joined by (visitor, play).
Outcome: replay within 120s of finish; D1. Correlation only. Usage: python3 -I analyze_trigger.py > aggregate_trigger.json"""
import sqlite3, json, re, datetime as dt, collections
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
W0, W1 = dt.date(2026, 11, 3), dt.date(2026, 11, 11)   # result_view fields exist from ~03/11
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed is not null and redeemed>0')}
P = lambda v: alias.get(v, v)
first = {}; days = collections.defaultdict(set); bad = set(qa); native = set()
plays = {}; rv = {}; ra = {}
q = "select visitor,user_id,type,occurred,play,mode,data from research_events where received<=? and occurred<=? and type in ('first_input','start','finish','quit','result_view','result_action','game_visit')"
for v, u, t, o, p, mode, data in c.execute(q, (cut, cut)):
    if not v: continue
    k = P(v)
    if u in qa: bad.add(k); bad.add(v)
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if t == 'game_visit' and '"browser":"native"' in data: native.add(k)
    if p and t in ('start', 'first_input', 'finish', 'quit'):
        x = plays.setdefault((k, p), dict(k=k, t=o, end=o, mode=mode, finish=False, wrong=0, correct=0, ms=None, level=None, maxCombo=None))
        x['t'] = min(x['t'], o); x['end'] = max(x['end'], o)
        if mode and not x['mode']: x['mode'] = mode
        if t == 'finish':
            j = json.loads(data); x['finish'] = True; x['end'] = o
            x['wrong'] = j.get('wrong') or 0; x['correct'] = j.get('correct') or 0; x['ms'] = j.get('ms'); x['level'] = j.get('level'); x['maxCombo'] = j.get('maxCombo')
    if t == 'result_view' and p and (k, p) not in rv:
        j = json.loads(data)
        rv[(k, p)] = {f: j.get(f) for f in ('roastId', 'goalNear', 'behindPct', 'abovePct', 'recordStatus', 'titleUp', 'shareUp', 'positionKind', 'resultLayout')}
    if t == 'result_action' and p:
        j = json.loads(data); ra.setdefault((k, p), []).append((o, j.get('action') or j.get('result') or 'unknown'))
vp = collections.defaultdict(list)
for x in plays.values(): vp[x['k']].append(x)
for k in vp: vp[k].sort(key=lambda x: x['t'])
ret = lambda k: D(first[k])+dt.timedelta(days=1) in days[k]
rows = []
for k, ps in vp.items():
    if k in bad or k in native or k not in first or not (W0 <= D(first[k]) <= W1) or (TODAY-D(first[k])).days < 2: continue
    p0 = ps[0]
    if not p0['finish'] or p0['mode'] not in ('sprint', 'blitz'): continue
    key = next(((kk, pp) for (kk, pp) in rv if kk == k and False), None)
    pid = None
    for (kk, pp), x in plays.items():
        if kk == k and x is p0: pid = pp; break
    view = rv.get((k, pid)); act = ra.get((k, pid), [])
    nxt = ps[1] if len(ps) > 1 else None
    rows.append(dict(k=k, p0=p0, view=view, replay=bool(nxt and nxt['t']-p0['end'] <= 120000), retry_btn=any(a == 'retry' for _, a in act), has_view=view is not None, d1=ret(k)))
def tab(rs, f, order=None):
    g = collections.defaultdict(list)
    for r in rs: g[f(r)].append(r)
    keys = order or sorted(g, key=lambda x: -len(g[x]))
    return {str(x): dict(n=len(g[x]), pct=pct(len(g[x]), len(rs)), replay_2min=pct(sum(r['replay'] for r in g[x]), len(g[x])), D1=pct(sum(r['d1'] for r in g[x]), len(g[x]))) for x in keys if x in g}
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)], n_first_play_finished=len(rows),
           with_result_view=sum(r['has_view'] for r in rows))
vr = [r for r in rows if r['has_view']]
out['n_with_view'] = len(vr)
for mode in ('sprint', 'blitz'):
    rs = [r for r in vr if r['p0']['mode'] == mode]
    o = dict(n=len(rs), replay_2min=pct(sum(r['replay'] for r in rs), len(rs)), D1=pct(sum(r['d1'] for r in rs), len(rs)))
    o['roastId'] = tab(rs, lambda r: r['view']['roastId'])
    o['goalNear'] = tab(rs, lambda r: r['view']['goalNear'])
    o['recordStatus'] = tab(rs, lambda r: r['view']['recordStatus'])
    o['titleUp'] = tab(rs, lambda r: r['view']['titleUp'])
    o['behindPct_bucket'] = tab(rs, lambda r: 'na' if r['view']['behindPct'] is None else '0-30' if r['view']['behindPct'] < 30 else '30-60' if r['view']['behindPct'] < 60 else '60-80' if r['view']['behindPct'] < 80 else '80+', ['0-30', '30-60', '60-80', '80+', 'na'])
    o['wrong'] = tab(rs, lambda r: '0' if r['p0']['wrong'] == 0 else '1-2' if r['p0']['wrong'] <= 2 else '3+', ['0', '1-2', '3+'])
    o['correct'] = tab(rs, lambda r: min(r['p0']['correct'], 20)//5*5, [0, 5, 10, 15, 20])
    o['title_level_bucket'] = tab(rs, lambda r: 'na' if r['p0']['level'] is None else r['p0']['level']//10*10)
    out[mode] = o
print(json.dumps(out, ensure_ascii=False, indent=1))
