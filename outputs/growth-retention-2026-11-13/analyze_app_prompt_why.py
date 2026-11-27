"""Read-only (13/11/2026): why eligible iPhone web players do not see the app-download popup (production 771986b since 10/11 01:20 VN).
Rebuilds every solo result screen of eligible visitor-days and classifies the likely blocker. Code facts (771986b):
 in-app iOS: popup after >=1 solo game, timer needs saved result + 0.9 s (3 s if effects); also logs escape chip_shown at the same moment.
 Safari iOS: popup after >=2 games counted in Safari, 1.5 s (3 s with effects) + saved result; one auto popup per tracking session; 'Để sau' = never again.
Aggregates only. Usage: python3 -I analyze_app_prompt_why.py > aggregate_app_prompt_why.json"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
START = int(dt.datetime(2026, 11, 10, 1, 20, tzinfo=VN).timestamp()*1000)
pct = lambda a, b: round(100*a/b, 1) if b else None
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(qa); env = {}; fin_all = collections.defaultdict(list); E = collections.defaultdict(list)
TYPES = ('finish', 'result_view', 'start', 'mode_select', 'screen_view', 'result_action', 'page_exit', 'session_end', 'escape_flow', 'homescreen_flow',
         'survey_seen', 'game_visit', 'mastery_promote', 'first_input', 'room_join', 'quit')
q = f"select visitor,user_id,type,occurred,play,mode,device,data from research_events where received<=? and occurred<=? and type in ({','.join('?'*len(TYPES))})"
for v, u, t, o, p, mode, dev, data in c.execute(q, (cut, cut)+TYPES):
    if not v: continue
    if u in qa: bad.add(v)
    if t == 'finish': fin_all[v].append((o, mode))
    if o < START - 86400000: continue
    try: j = json.loads(data) if data else {}
    except Exception: j = {}
    b = j.get('browser')
    if b and (v not in env or o > env[v]['t']):
        env[v] = dict(t=o, browser=b, inApp=j.get('inApp'), ctx=j.get('browserContext') or '', dev=dev, disp=j.get('displayMode'))
    if o < START: continue
    E[v].append(dict(o=o, t=t, p=p, mode=mode, app=j.get('app'), a=j.get('action') or j.get('result'), src=j.get('source'), screen=j.get('screen'),
                     rec=j.get('recordStatus'), titleUp=j.get('titleUp')))
def kind(v):
    e = env.get(v)
    if not e or e['browser'] == 'native' or e['dev'] != 'mobile' or e['disp'] == 'standalone' or e['ctx'] == 'standalone': return None
    if e['inApp'] or e['ctx'].startswith('inapp'):
        return None if (e['ctx'] == 'inapp-android' or e['browser'] == 'chrome') else 'inapp-ios'
    return 'safari-ios' if e['browser'] == 'safari' else None
SOLO = ('sprint', 'blitz', 'zen')
capable = set()   # app bundles that have shown the popup at least once
for v, es in E.items():
    for e in es:
        if e['t'] == 'homescreen_flow' and e['a'] == 'app_prompt_shown' and e['app']: capable.add(e['app'])
rows = []; screens = []
for v, es in E.items():
    if v in bad: continue
    k = kind(v)
    if not k: continue
    es.sort(key=lambda e: e['o'])
    for d in sorted({D(e['o']) for e in es}):
        day = [e for e in es if D(e['o']) == d]
        solo_fin = [(o, md) for o, md in fin_all[v] if D(o) == d and md in SOLO]
        any_fin = [(o, md) for o, md in fin_all[v] if D(o) == d]
        before = sum(1 for o, md in fin_all[v] if D(o) < d and md in SOLO)
        if k == 'inapp-ios': elig_any = len(any_fin) >= 1; elig_solo = len(solo_fin) >= 1
        else: elig_any = before + len(any_fin) >= 2; elig_solo = before + len(solo_fin) >= 2
        if not elig_any: continue
        shown = any(e['t'] == 'homescreen_flow' and e['a'] == 'app_prompt_shown' for e in day)
        later_before = any(e['t'] == 'homescreen_flow' and e['a'] == 'app_prompt_later' and D(e['o']) < d for e in es)
        rv = [e for e in day if e['t'] == 'result_view']
        # dwell on each result screen = time to next meaningful event
        dw = []
        for e in rv:
            nxt = next((x for x in es if x['o'] > e['o'] and x['t'] in ('start', 'mode_select', 'screen_view', 'result_action', 'page_exit', 'session_end', 'room_join', 'result_view')), None)
            dur = (nxt['o']-e['o'])/1000 if nxt else None
            effects = e['rec'] in ('improved',) or bool(e['titleUp'])
            dw.append((dur, effects, nxt['t'] if nxt else 'none', e['app']))
            screens.append(dict(kind=k, shown_day=shown, dur=dur, nxt=nxt['t'] if nxt else 'none'))
        chip = any(e['t'] == 'escape_flow' and e['a'] == 'chip_shown' for e in day)
        survey = any(e['t'] == 'survey_seen' for e in day)
        apps = {e['app'] for e in day if e['app']}
        if shown: reason = 'shown'
        elif later_before: reason = 'dismissed_before'
        elif not elig_solo: reason = 'only_group_or_1v1_results'
        elif apps and not (apps & capable): reason = 'old_cached_app_version'
        elif not rv: reason = 'no_solo_result_screen_logged'
        elif k == 'inapp-ios' and chip: reason = 'timer_reached_but_blocked'
        elif all(x[0] is not None and x[0] < (3 if x[1] else (0.9 if k == 'inapp-ios' else 1.5)) + 0.5 for x in dw): reason = 'left_result_before_popup_time'
        elif k == 'safari-ios' and all(x[0] is not None and x[0] < 4.5 for x in dw): reason = 'left_within_4.5s_maybe_save_wait'
        else: reason = 'unexplained'
        rows.append(dict(kind=k, reason=reason, n_results=len(rv), max_dwell=max([x[0] for x in dw if x[0] is not None], default=None), survey=survey, chip=chip))
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), since_vn='2026-11-10 01:20', popup_capable_app_versions=sorted(capable))
for k in ('inapp-ios', 'safari-ios'):
    rs = [r for r in rows if r['kind'] == k]
    out[k] = dict(eligible_visitor_days=len(rs), reasons=dict(collections.Counter(r['reason'] for r in rs).most_common()),
                  unexplained_max_dwell_median_s=statistics.median([r['max_dwell'] for r in rs if r['reason'] == 'unexplained' and r['max_dwell'] is not None] or [0]),
                  unexplained_with_survey=sum(r['survey'] for r in rs if r['reason'] == 'unexplained'))
    sc = [s for s in screens if s['kind'] == k and s['dur'] is not None]
    out[k]['result_screen_dwell'] = dict(n=len(sc), lt1_5s=pct(sum(s['dur'] < 1.5 for s in sc), len(sc)), lt3s=pct(sum(s['dur'] < 3 for s in sc), len(sc)),
        lt5s=pct(sum(s['dur'] < 5 for s in sc), len(sc)), median_s=round(statistics.median([s['dur'] for s in sc]), 1) if sc else None,
        next_event=dict(collections.Counter(s['nxt'] for s in screens if s['kind'] == k).most_common(6)))
print(json.dumps(out, ensure_ascii=False, indent=1))
