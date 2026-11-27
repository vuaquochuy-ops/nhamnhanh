"""Read-only retention review after 14/11 releases (app prompt 4c97068 02:17, versus join 80ff731 01:52 VN).
Unit: visitor/device (not person). Aggregates only. Run from hub: python3 -I outputs/retention-review-2026-11-18/analyze.py"""
import collections as C, datetime as dt, json, re, sqlite3
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda t: (t+7*3600000)//86400000
ds = lambda d: str(dt.date(1970,1,1)+dt.timedelta(days=d))[5:]
TODAY = day(cut)
D0 = day(int(dt.datetime(2026,11,1,tzinfo=VN).timestamp()*1000))
REL = int(dt.datetime(2026,11,14,2,17,tzinfo=VN).timestamp()*1000)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa |= set(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(qa)
V = {}
def new(): return dict(native=False, web=False, ios=False, standalone=False, first=None, fseen=None, days=set(), fin=[], hs=[], vs=[], opens=set())
q = """select visitor,user_id,type,occurred,mode,
 json_extract(data,'$.browser'), json_extract(data,'$.installPlatform'), json_extract(data,'$.displayMode'),
 case when type in ('homescreen_flow','versus_invite') then json_extract(data,'$.action') end,
 case when type in ('homescreen_flow','versus_invite') then coalesce(json_extract(data,'$.reason'),json_extract(data,'$.inviteError')) end,
 case when type in ('homescreen_flow','versus_invite') then coalesce(json_extract(data,'$.ct'),json_extract(data,'$.failDetail')) end,
 case when type='homescreen_flow' then json_extract(data,'$.surface') end
 from research_events where received<=? and occurred<=? and type in ('visit','start','first_input','finish','homescreen_flow','versus_invite')"""
for v,u,t,o,mode,b,ip,disp,a,r1,r2,surf in c.execute(q,(cut,cut)):
    if not v: continue
    if u in qa: bad.add(v)
    z = V.get(v) or V.setdefault(v,new())
    if b == 'native': z['native'] = True
    elif b: z['web'] = True
    if ip == 'ios' and b != 'native': z['ios'] = True
    if disp == 'standalone': z['standalone'] = True
    z['fseen'] = o if z['fseen'] is None else min(z['fseen'],o)
    d = day(o); z['opens'].add(d)
    if t == 'first_input':
        z['days'].add(d); z['first'] = o if z['first'] is None else min(z['first'],o)
    elif t == 'finish': z['fin'].append((o,mode))
    elif t == 'homescreen_flow' and o >= REL-4*86400000: z['hs'].append((o,a,r1,r2,surf))
    elif t == 'versus_invite': z['vs'].append((o,a,r1,r2))
print('scan done', flush=True)
V = {v:z for v,z in V.items() if v not in bad}
pct = lambda a,n: round(100*a/n,1) if n else None
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(), last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(), missing=m['missing'], excluded_qa=len(bad))
plat = lambda z: 'app' if z['native'] else 'web'
# A. cohorts by first_input day
coh = []
for d in range(D0, TODAY+1):
    row = dict(day=ds(d))
    for p in ('app','web'):
        zs = [z for z in V.values() if z['first'] is not None and day(z['first'])==d and plat(z)==p]
        row[p+'_new'] = len(zs)
        for k in (1,3,7):
            if d+k < TODAY: row[f'{p}_D{k}'] = pct(sum(d+k in z['days'] for z in zs), len(zs))
        if p == 'web':
            iz = [z for z in zs if z['ios'] and not z['standalone']]
            row['web_ios_new'] = len(iz)
            if d+1 < TODAY: row['web_ios_D1'] = pct(sum(d+1 in z['days'] for z in iz), len(iz)); row['web_other_D1'] = pct(sum(d+1 in z['days'] for z in zs if z not in iz), len(zs)-len(iz))
    coh.append(row)
out['cohorts'] = coh
# daily actives
out['daily_active'] = [dict(day=ds(d), **{f'{p}_players':sum(d in z['days'] for z in V.values() if plat(z)==p) for p in ('app','web')},
    **{f'{p}_returning':sum(d in z['days'] and day(z['first'])<d for z in V.values() if plat(z)==p and z['first']) for p in ('app','web')},
    app_new_devices=sum(day(z['fseen'])==d for z in V.values() if z['native'])) for d in range(D0, TODAY+1)]
# B. app prompt: iPhone web (not standalone) players per day since 11/11
ap = []
for d in range(TODAY-7, TODAY+1):
    act = [z for z in V.values() if not z['native'] and z['ios'] and not z['standalone'] and d in z['days']]
    ev = lambda z,a: [e for e in z['hs'] if day(e[0])==d and e[1]==a]
    shown = sum(bool(ev(z,'app_prompt_shown')) for z in act)
    anyinv = sum(bool(ev(z,'app_prompt_shown') or ev(z,'card_shown') or ev(z,'app_bar_shown')) for z in act)
    store = sum(bool(ev(z,'app_store_open')) for z in act)
    newb = [z for z in act if day(z['first'])==d]
    noshow = [z for z in act if not ev(z,'app_prompt_shown')]
    reasons = C.Counter()
    for z in noshow:
        rs = {e[2] for e in ev(z,'app_prompt_skipped')}
        reasons[('no_eligible_event' if not ev(z,'app_prompt_eligible') else 'eligible_but_no_skip_reason') if not rs else sorted(rs)[0] if len(rs)==1 else 'multi:'+'+'.join(sorted(rs))] += 1
    ap.append(dict(day=ds(d), ios_web_players=len(act), popup_shown=pct(shown,len(act)), any_invite_seen=pct(anyinv,len(act)), store_open=store, store_open_pct=pct(store,len(act)),
        new_ios_web=len(newb), new_popup_shown=pct(sum(bool(ev(z,'app_prompt_shown')) for z in newb),len(newb)),
        store_by_ct=dict(C.Counter(e[3] for z in act for e in ev(z,'app_store_open'))),
        shown_by_surface=dict(C.Counter(e[4] for z in act for e in ev(z,'app_prompt_shown'))),
        not_shown_reasons=dict(reasons.most_common(8))))
out['app_prompt'] = ap
# C. versus invite openers
vrows = []
for z in V.values():
    es = sorted(z['vs'])
    opens = [e for e in es if e[1] in ('invite_open','invite_join_auto','invite_join_manual','invite_landing_view')]
    if not opens: continue
    t0 = opens[0][0]; d = day(t0)
    if d < D0: continue
    fails = [e for e in es if e[1]=='invite_join_failed' and day(e[0])==d]
    attempted = any(e[1] in ('invite_join_auto','invite_join_manual','invite_join_ok','invite_join_failed') for e in es if day(e[0])==d)
    vrows.append(dict(d=d, new=z['fseen']>=t0-3600000, failed=bool(fails), err=fails[0][2] if fails else None, det=fails[0][3] if fails else None,
        ok=any(e[1]=='invite_join_ok' and day(e[0])==d for e in es), attempted=attempted,
        played_vs=any(md=='versus' and o>=t0 and day(o)==d for o,md in z['fin']), played_solo=any(md!='versus' and md!='group' and o>=t0 and day(o)==d for o,md in z['fin']),
        d1=(d+1 in z['days']) if d+1<TODAY else None, app=z['native']))
def vsum(rs):
    n=len(rs); r1=[r for r in rs if r['d1'] is not None]
    return dict(n=n, attempted=pct(sum(r['attempted'] for r in rs),n), failed=pct(sum(r['failed'] for r in rs),n), joined_ok=pct(sum(r['ok'] for r in rs),n),
        played_1v1=pct(sum(r['played_vs'] for r in rs),n), played_solo_same_day=pct(sum(r['played_solo'] for r in rs),n), D1=pct(sum(r['d1'] for r in r1),len(r1)), D1_n=len(r1),
        err=dict(C.Counter(r['err'] for r in rs if r['failed'])), fail_detail=dict(C.Counter(f"{r['err']}:{r['det']}" for r in rs if r['failed'])))
REL_D = day(REL)
out['versus'] = dict(before_03_13=vsum([r for r in vrows if r['d']<REL_D]), after_14_18=vsum([r for r in vrows if r['d']>=REL_D]),
    after_new=vsum([r for r in vrows if r['d']>=REL_D and r['new']]),
    by_day={ds(d):dict(n=sum(r['d']==d for r in vrows), failed=pct(sum(r['failed'] for r in vrows if r['d']==d), sum(r['d']==d for r in vrows)), attempted=pct(sum(r['attempted'] for r in vrows if r['d']==d), sum(r['d']==d for r in vrows))) for d in range(D0,TODAY+1)})
(Path(__file__).with_name('aggregate.json')).write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=1))
