"""Read-only (13/11/2026): retention with in-app -> Safari/Chrome handoff merged (escape_redemptions), daily cohorts,
in-app escape funnel, invitees' next step, native zero-finish. Aggregates only; person = merged visitors via handoff only.
Usage: python3 -I analyze_merged.py > aggregate_merged.json"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed is not null and redeemed>0')}
P = lambda v: alias.get(v, v)          # person key
moved_from = set(alias.values()); moved_to = set(alias)
TYPES = ('game_visit','screen_view','mode_select','start','first_input','finish','quit','result_view','escape_flow','group_flow','versus_invite','room_join')
env = {}; seen = {}; days = collections.defaultdict(set); first = {}; bad = set(qa); src = collections.defaultdict(list)
fin = collections.defaultdict(list); starts = collections.defaultdict(list); esc = collections.defaultdict(set); pl = {}
q = f"select visitor,user_id,type,occurred,play,mode,source,device,data from research_events where received<=? and occurred<=? and type in ({','.join('?'*len(TYPES))})"
for v, u, t, o, p, mode, s, dev, data in c.execute(q, (cut, cut)+TYPES):
    if not v: continue
    if u in qa: bad.add(v)
    k = P(v)
    if k not in seen or o < seen[k]: seen[k] = o
    if t in ('game_visit','screen_view','mode_select','start','first_input','finish','quit','result_view'):
        pass
    j = None
    if t in ('game_visit','screen_view','mode_select','escape_flow') or t == 'quit':
        try: j = json.loads(data)
        except Exception: j = {}
        b = j.get('browser')
        if b and t != 'escape_flow' and (v not in env or o < env[v]['t']):
            env[v] = dict(t=o, browser=b, inApp=j.get('inApp'), ctx=j.get('browserContext') or '', dev=dev, disp=j.get('displayMode'))
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if t == 'escape_flow' and j: esc[k].add(j.get('action'))
    if s and s != '{}':
        try: sj = json.loads(s); kk = sj.get('medium') or ('link:'+sj['link'][:6] if 'link' in sj else None)
        except Exception: kk = None
        if kk: src[k].append((o, kk))
    if p and t in ('start','first_input','finish','quit'):
        x = pl.setdefault((k, p), dict(k=k, t=o, mode=mode, finish=False, quit=None, start=False))
        x['t'] = min(x['t'], o)
        if mode and not x['mode']: x['mode'] = mode
        if t == 'finish': x['finish'] = True
        if t == 'start': x['start'] = True
        if t == 'quit': x['quit'] = (j or {}).get('reason') or 'unknown'
bad_p = {P(v) for v in bad} | bad
vpl = collections.defaultdict(list)
for x in pl.values(): vpl[x['k']].append(x)
for k in vpl: vpl[k].sort(key=lambda x: x['t'])

def seg(k):
    # person env = earliest visitor env among source/dest (source first)
    cand = [vv for vv in ([k] + [d for d, s in alias.items() if s == k]) if vv in env]
    e = env.get(k) or (env.get(cand[0]) if cand else None)
    if not e: return 'unknown'
    if e['browser'] == 'native': return 'native'
    ia = e['inApp']
    if ia in ('threads','facebook','zalo','instagram'): return 'inapp-'+ia
    if ia or e['ctx'].startswith('inapp') or e['ctx'] == 'android-webview': return 'inapp-other'
    if e['ctx'] == 'standalone' or e['disp'] == 'standalone': return 'pwa'
    return 'web-'+e['browser']
dest_of = collections.defaultdict(list)
for d, s in alias.items(): dest_of[s].append(d)
okD = lambda k, n: (TODAY-D(first[k])).days >= n+1
ret = lambda k, n: D(first[k])+dt.timedelta(days=n) in days[k]
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000, VN).isoformat(),
           handoff_redeemed_pairs=len(alias), excluded=len(bad_p))
# daily cohort 01/11..11/11: label 'other' vs rest, raw (no merge) vs merged persons
def cohort(days_lo, days_hi, merged):
    res = collections.defaultdict(lambda: [0, 0])
    ks = [k for k in first if k not in bad_p and days_lo <= D(first[k]) <= days_hi and okD(k, 1)]
    for k in ks:
        if not merged and k in moved_to: continue
        res['all'][0] += 1; res['all'][1] += ret(k, 1)
        s = seg(k); res[s][0] += 1; res[s][1] += ret(k, 1)
    return {s: dict(n=a, D1=pct(b, a)) for s, (a, b) in sorted(res.items(), key=lambda kv: -kv[1][0])}
out['cohort_0111_0311_merged'] = cohort(dt.date(2026, 11, 1), dt.date(2026, 11, 3), True)
out['cohort_0411_1111_merged'] = cohort(dt.date(2026, 11, 4), dt.date(2026, 11, 11), True)
out['cohort_0411_1111_destinations_counted_as_new_unmerged'] = cohort(dt.date(2026, 11, 4), dt.date(2026, 11, 11), False)
# destinations counted as separate 'new players' in raw numbers
out['destination_visitors_with_first_input_0411_1111'] = sum(1 for d in moved_to if d in first and dt.date(2026, 11, 4) <= D(first[d]) <= dt.date(2026, 11, 11))
# in-app funnel (persons whose source env is in-app, arrived 04-11/11)
fun = collections.defaultdict(lambda: collections.Counter())
for k, o in seen.items():
    if k in bad_p or not (dt.date(2026, 11, 4) <= D(o) <= dt.date(2026, 11, 11)): continue
    s = seg(k)
    if not s.startswith('inapp'): continue
    f = fun[s]; f['arrived'] += 1
    a = esc.get(k, set()) | set().union(*[esc.get(d, set()) for d in dest_of.get(k, [])]) if dest_of.get(k) else esc.get(k, set())
    f['first_input'] += k in first
    f['prompt_shown'] += 'prompt_shown' in a; f['handoff_created'] += 'handoff_created' in a
    f['handoff_failed'] += 'handoff_failed' in a; f['moved_redeemed'] += k in dest_of
    f['auto_attempt'] += 'auto_attempt' in a
    if k in first and okD(k, 1):
        f['d1_n'] += 1; f['d1_ret'] += ret(k, 1)
        if k in dest_of: f['d1_n_moved'] += 1; f['d1_ret_moved'] += ret(k, 1)
        else: f['d1_n_stay'] += 1; f['d1_ret_stay'] += ret(k, 1)
out['inapp_funnel_0411_1111'] = {s: dict(f) for s, f in fun.items()}
# invitees: next step after invite (web persons, 04-11/11 cohort)
def invitee(kind):
    ks = [k for k in first if k not in bad_p and dt.date(2026, 11, 4) <= D(first[k]) <= dt.date(2026, 11, 11) and seg(k) != 'native'
          and any(kk == kind and first[k]-86400000 <= o <= first[k]+86400000 for o, kk in src.get(k, []))]
    r = dict(n=len(ks))
    d1 = [k for k in ks if okD(k, 1)]
    day1 = lambda k: [x for x in vpl.get(k, []) if D(x['t']) == D(first[k]) and x['finish']]
    solo = [k for k in d1 if any(x['mode'] in ('sprint', 'blitz', 'zen') for x in day1(k))]
    only = [k for k in d1 if day1(k) and not any(x['mode'] in ('sprint', 'blitz', 'zen') for x in day1(k))]
    zero = [k for k in d1 if not day1(k)]
    nplays = lambda k: len(day1(k))
    r['D1_all'] = pct(sum(ret(k, 1) for k in d1), len(d1))
    r['played_solo_day1'] = dict(n=len(solo), D1=pct(sum(ret(k, 1) for k in solo), len(solo)))
    r['only_multiplayer_day1'] = dict(n=len(only), D1=pct(sum(ret(k, 1) for k in only), len(only)))
    r['no_finished_play_day1'] = dict(n=len(zero), D1=pct(sum(ret(k, 1) for k in zero), len(zero)))
    r['finished_plays_day1_median'] = statistics.median([nplays(k) for k in d1]) if d1 else None
    r['inapp_share_pct'] = pct(sum(seg(k).startswith('inapp') for k in ks), len(ks))
    return r
out['invitees'] = {k: invitee(k) for k in ('group_invite', 'versus_invite')}
# native: zero-finish and retry
nat = [k for k in first if k not in bad_p and dt.date(2026, 11, 4) <= D(first[k]) <= dt.date(2026, 11, 11) and seg(k) == 'native']
def nat_stats(ks):
    d1 = [k for k in ks if okD(k, 1)]
    zero = [k for k in d1 if not any(D(x['t']) == D(first[k]) and x['finish'] for x in vpl.get(k, []))]
    one = [k for k in d1 if sum(D(x['t']) == D(first[k]) and x['finish'] for x in vpl.get(k, [])) == 1]
    many = [k for k in d1 if sum(D(x['t']) == D(first[k]) and x['finish'] for x in vpl.get(k, [])) >= 2]
    fp = [vpl[k][0] for k in ks if vpl.get(k)]
    unf = [x for x in fp if not x['finish']]
    # retried: another play of same person within 5 min after the unfinished first play
    retried = 0
    for x in unf:
        retried += any(y['t'] > x['t'] and y['t']-x['t'] <= 300000 for y in vpl[x['k']][1:])
    return dict(n=len(ks), d1_n=len(d1), zero_finish_day1=dict(n=len(zero), D1=pct(sum(ret(k, 1) for k in zero), len(zero))),
                one_finish_day1=dict(n=len(one), D1=pct(sum(ret(k, 1) for k in one), len(one))),
                ge2_finish_day1=dict(n=len(many), D1=pct(sum(ret(k, 1) for k in many), len(many))),
                first_play_unfinished=len(unf), retried_within_5min=retried,
                unfinished_by_reason=dict(collections.Counter(x['quit'] or 'none' for x in unf)),
                unfinished_modes=dict(collections.Counter(x['mode'] or '?' for x in unf)))
out['native'] = nat_stats(nat)
webs = [k for k in first if k not in bad_p and dt.date(2026, 11, 4) <= D(first[k]) <= dt.date(2026, 11, 11) and seg(k) in ('web-chrome', 'web-safari')]
out['web_chrome_safari_for_comparison'] = nat_stats(webs)
# native by cohort day (D1, n)
byd = collections.defaultdict(lambda: [0, 0])
for k in nat:
    if okD(k, 1): byd[str(D(first[k]))][0] += 1; byd[str(D(first[k]))][1] += ret(k, 1)
out['native_cohort_by_day'] = {d: dict(n=a, D1=pct(b, a)) for d, (a, b) in sorted(byd.items())}
print(json.dumps(out, ensure_ascii=False, indent=1))
