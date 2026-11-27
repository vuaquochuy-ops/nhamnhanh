"""Read-only (13/11/2026): why so few people see the app-download popup? Funnel per VN day since production 10/11 01:20 VN.
Web visitors with first_input that day -> iPhone-like (mobile Safari, or in-app non-Android) -> rule-eligible (in-app: >=1 finished game that day;
Safari: >=2 finished games so far) -> popup shown (app_prompt_shown) -> App Store opened. Aggregates only. Visitor != person.
Usage: python3 -I analyze_app_prompt.py > aggregate_app_prompt.json"""
import sqlite3, json, re, datetime as dt, collections
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
START = int(dt.datetime(2026, 11, 10, 1, 20, tzinfo=VN).timestamp()*1000)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(qa); env = {}; active = collections.defaultdict(set); fin = collections.defaultdict(list); ev = collections.defaultdict(list)
q = "select visitor,user_id,type,occurred,device,data from research_events where received<=? and occurred<=? and type in ('first_input','finish','homescreen_flow','game_visit','screen_view','escape_flow','prompt_suppressed')"
for v, u, t, o, dev, data in c.execute(q, (cut, cut)):
    if not v: continue
    if u in qa: bad.add(v)
    if t == 'finish': fin[v].append(o); continue
    if o < START - 86400000*30 and t != 'first_input': continue
    try: j = json.loads(data) if data else {}
    except Exception: j = {}
    b = j.get('browser')
    if b and o >= START - 86400000 and (v not in env or o > env[v]['t']):
        env[v] = dict(t=o, browser=b, inApp=j.get('inApp'), ctx=j.get('browserContext') or '', dev=dev, disp=j.get('displayMode'))
    if o < START: continue
    if t == 'first_input': active[D(o)].add(v)
    elif t == 'homescreen_flow': ev[v].append((o, j.get('action'), j.get('source') or j.get('appSource')))
    elif t == 'escape_flow' and j.get('action') in ('prompt_shown', 'chip_shown'): ev[v].append((o, 'escape_'+j['action'], None))
    elif t == 'prompt_suppressed': ev[v].append((o, 'suppressed:'+str(j.get('promptSuppressed'))+':'+str(j.get('suppressReason')), None))
def kind(v):
    e = env.get(v)
    if not e: return 'unknown'
    if e['browser'] == 'native': return 'native'
    if e['dev'] != 'mobile': return 'desktop'
    if e['disp'] == 'standalone' or e['ctx'] == 'standalone': return 'icon'
    if e['inApp'] or e['ctx'].startswith('inapp'):
        return 'inapp-android' if e['ctx'] == 'inapp-android' or e['browser'] == 'chrome' else 'inapp-ios'
    if e['browser'] == 'safari': return 'safari-ios'
    return 'android-or-other'
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), since_vn='2026-11-10 01:20', days={})
tot = collections.Counter()
for d in sorted(active):
    vs = [v for v in active[d] if v not in bad]
    k = collections.Counter(kind(v) for v in vs)
    done_day = lambda v: sum(D(o) == d for o in fin[v]); done_sofar = lambda v: sum(D(o) <= d for o in fin[v])
    el_in = [v for v in vs if kind(v) == 'inapp-ios' and done_day(v) >= 1]
    el_sf = [v for v in vs if kind(v) == 'safari-ios' and done_sofar(v) >= 2]
    later_before = lambda v: any(a == 'app_prompt_later' and D(o) < d for o, a, _ in ev[v])
    shown = lambda v, src=None: any(a == 'app_prompt_shown' and D(o) == d and (src is None or s == src) for o, a, s in ev[v])
    store = lambda v: any(a == 'app_store_open' and D(o) == d for o, a, _ in ev[v])
    row = dict(web_active=len(vs) - k['native'], by_kind=dict(k),
               inapp_ios_eligible=len(el_in), inapp_ios_shown=sum(shown(v) for v in el_in),
               safari_eligible=len(el_sf), safari_dismissed_before=sum(later_before(v) for v in el_sf), safari_shown=sum(shown(v) for v in el_sf),
               any_shown_all=sum(shown(v) for v in vs), store_open_all=sum(store(v) for v in vs),
               shown_by_source=dict(collections.Counter(s for v in vs for o, a, s in ev[v] if a == 'app_prompt_shown' and D(o) == d)),
               store_by_source=dict(collections.Counter(s for v in vs for o, a, s in ev[v] if a == 'app_store_open' and D(o) == d)),
               bar_or_banner_shown=dict(collections.Counter(a for v in vs for o, a, s in ev[v] if a in ('app_bar_shown', 'app_entry_shown') and D(o) == d)),
               suppressed=dict(collections.Counter(a for v in vs for o, a, _ in ev[v] if a.startswith('suppressed') and D(o) == d)))
    out['days'][str(d)] = row
    for f in ('web_active', 'inapp_ios_eligible', 'inapp_ios_shown', 'safari_eligible', 'safari_dismissed_before', 'safari_shown', 'any_shown_all', 'store_open_all'): tot[f] += row[f]
    for kk, n in k.items(): tot['kind:'+kk] += n
out['totals'] = dict(tot)
print(json.dumps(out, ensure_ascii=False, indent=1))
