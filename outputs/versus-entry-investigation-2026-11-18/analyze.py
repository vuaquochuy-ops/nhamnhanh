"""Read-only invite entry investigation. Public output contains aggregates only.

Run from hub: python3 -I outputs/versus-entry-investigation-2026-11-18/analyze.py
The private cache contains identifiers and stays under ignored work/analytics.
"""
import bisect
import collections as C
import datetime as dt
import json
import os
from pathlib import Path
import re
import sqlite3

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
PRIVATE = ROOT / 'work/analytics/room-entry-20261118'
PRIVATE.mkdir(exist_ok=True, mode=0o700)
VN = dt.timezone(dt.timedelta(hours=7))
DAY = 86400000
day = lambda t: (t + 7*3600000)//DAY
stamp = lambda t: dt.datetime.fromtimestamp(t/1000, VN).isoformat()
rel = int(dt.datetime(2026,11,14,1,58,29,tzinfo=VN).timestamp()*1000)
start = int(dt.datetime(2026,11,3,tzinfo=VN).timestamp()*1000)
dbpath = (ROOT/'work/analytics/latest.sqlite').resolve()

def obj(value):
    try:
        x=json.loads(value or '{}')
        return x if isinstance(x,dict) else {}
    except (ValueError,TypeError):
        return {}

with sqlite3.connect(dbpath.as_uri()+'?mode=ro',uri=True) as db:
    manifest=obj(db.execute('select json from analytics_manifest').fetchone()[0])
    cut=manifest['snapshotAt']
    qa={v[0] for v in db.execute('select identity from research_flags where is_test=1')}
    qa |= set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
    escapes=list(db.execute('select source_visitor,destination_visitor,created,redeemed,in_app from escape_redemptions'))
    cache=PRIVATE/(str(cut)+'.json')
    if cache.exists():
        payload=json.loads(cache.read_text())
        invites,context,bad=payload['invites'],payload['context'],set(payload['bad'])
        print('private cache loaded',flush=True)
    else:
        invites=[]
        for event,v,u,s,o,r,raw in db.execute("select event,visitor,user_id,session,occurred,received,data from research_events where type='versus_invite' and occurred<=? and received<=?",(cut,cut)):
            if v: invites.append(dict(id=event,v=v,u=u,s=s,t=o,r=r,d=obj(raw)))
        print('invite scan complete:',len(invites),flush=True)
        visitors={e['v'] for e in invites}
        bad=set(qa)
        context=[]
        # Keep only fields needed for this investigation; do not copy answer logs.
        keys=['action','browser','browserContext','inApp','installPlatform','auth','screen','app','pageId','reason','entry','origin','escapeMethod','escapeFailure','escapeElapsedMs','sourceInApp','activeMs','status']
        projection="json_object("+','.join("'"+k+"',json_extract(data,'$."+k+"')" for k in keys)+")"
        types=['visit','screen_view','first_input','finish','quit','room_view','room_join','room_create','escape_flow','page_exit','client_error','session_end','mode_select']
        sql="select visitor,user_id,session,type,mode,occurred,received,"+projection+" from research_events where occurred<=? and received<=? and ((visitor in (select value from json_each(?)) and type in (select value from json_each(?))) or user_id in (select value from json_each(?)))"
        for v,u,s,typ,mode,o,r,raw in db.execute(sql,(cut,cut,json.dumps(list(visitors)),json.dumps(types),json.dumps(list(qa)))):
            if u in qa: bad.add(v)
            if v in visitors: context.append(dict(v=v,u=u,s=s,type=typ,mode=mode,t=o,r=r,d=obj(raw)))
        for e in invites:
            if e['u'] in qa: bad.add(e['v'])
        cache.write_text(json.dumps(dict(invites=invites,context=context,bad=list(bad)),ensure_ascii=False))
        os.chmod(cache,0o600)
        print('context scan complete:',len(context),flush=True)

excluded_devices=len({e['v'] for e in invites if e['v'] in bad})
invites=[e for e in invites if e['v'] not in bad]
context=[e for e in context if e['v'] not in bad]
byv=C.defaultdict(list)
ctx=C.defaultdict(list)
for e in invites: byv[e['v']].append(e)
for e in context: ctx[e['v']].append(e)
for es in list(byv.values())+list(ctx.values()): es.sort(key=lambda e:(e['t'],e.get('id','')))
action=lambda e:e['d'].get('action')
attempts={'invite_join_auto','invite_join_manual','invite_join_ok','invite_join_failed'}
opening={'invite_open','invite_join_auto','invite_join_manual','invite_landing_view'}
def pct(a,n): return round(100*a/n,2) if n else None
def distribution(xs): return dict(C.Counter(str(x) for x in xs).most_common())
def quantiles(xs):
    xs=sorted(xs)
    return {k:round(xs[min(len(xs)-1,int((len(xs)-1)*q))],2) for k,q in [('min',0),('p25',.25),('median',.5),('p75',.75),('p90',.9),('max',1)]} if xs else {}
def summary(rows):
    n=len(rows)
    return dict(n=n,attempted=sum(r['attempted'] for r in rows),failed=sum(r['failed'] for r in rows),ok=sum(r['ok'] for r in rows),failed_pct=pct(sum(r['failed'] for r in rows),n),attempted_pct=pct(sum(r['attempted'] for r in rows),n),ok_pct=pct(sum(r['ok'] for r in rows),n),failed_among_attempted_pct=pct(sum(r['failed'] for r in rows),sum(r['attempted'] for r in rows)),failed_and_ok=sum(r['failed'] and r['ok'] for r in rows),failure_first=distribution(r['first_error'] for r in rows if r['failed']))

# Reproduce the previous report: one device, first invite day, outcomes that day.
legacy=[]
for v,es in byv.items():
    opens=[e for e in es if action(e) in opening]
    if not opens: continue
    first=opens[0]
    if first['t']<start: continue
    same=[e for e in es if day(e['t'])==day(first['t'])]
    fail=[e for e in same if action(e)=='invite_join_failed']
    legacy.append(dict(v=v,t=first['t'],attempted=any(action(e) in attempts for e in same),failed=bool(fail),ok=any(action(e)=='invite_join_ok' for e in same),first_error=(fail[0]['d'].get('inviteError','missing')+':'+str(fail[0]['d'].get('failDetail'))) if fail else None))
legacy_after=[r for r in legacy if day(r['t'])>=day(rel)]

# A visit episode starts with invite_open, ends at a new invite_open in same
# tracking session, or after 30 minutes. No room ID exists in this telemetry.
episodes=[]
for v,es in byv.items():
    opens=[e for e in es if action(e)=='invite_open' and e['t']>=rel]
    for i,first in enumerate(opens):
        end=min(cut,first['t']+30*60000)
        for nxt in opens[i+1:]:
            if nxt['s']==first['s']:
                end=min(end,nxt['t']);break
        ev=[e for e in es if e['s']==first['s'] and first['t']<=e['t']<end]
        ce=[e for e in ctx[v] if e['s']==first['s'] and first['t']<=e['t']<end]
        fail=[e for e in ev if action(e)=='invite_join_failed']
        join=[e for e in ev if action(e) in attempts]
        ok=[e for e in ev if action(e)=='invite_join_ok']
        episodes.append(dict(v=v,s=first['s'],t=first['t'],end=end,d=first['d'],ev=ev,ce=ce,fail=fail,join=join,oks=ok,failed=bool(fail),attempted=bool(join),ok=bool(ok),first_error=(fail[0]['d'].get('inviteError','missing')+':'+str(fail[0]['d'].get('failDetail'))) if fail else None))

failure_events=[e for e in invites if e['t']>=rel and action(e)=='invite_join_failed']
def failure_stats(events):
    n=len(events)
    recovered=sum(any(action(x)=='invite_join_ok' and 0<=x['t']-e['t']<=30*60000 and x['s']==e['s'] for x in byv[e['v']]) for e in events)
    return dict(events=n,devices=len({e['v'] for e in events}),same_session_ok_within_30m=recovered,room_age_sec=quantiles([e['d']['roomAgeSec'] for e in events if e['d'].get('roomAgeSec') is not None]),browser=distribution(e['d'].get('browserContext') for e in events),join_via=distribution(e['d'].get('joinVia') for e in events),auth=distribution(e['d'].get('auth') for e in events),by_day=distribution(stamp(e['t'])[:10] for e in events))
groups=C.defaultdict(list)
for e in failure_events:groups[str(e['d'].get('inviteError'))+':'+str(e['d'].get('failDetail'))].append(e)

no=[r for r in episodes if not r['attempted']]
def no_attempt(rows):
    return dict(n=len(rows),devices=len({r['v'] for r in rows}),browser=distribution(r['d'].get('browserContext') for r in rows),auth=distribution(r['d'].get('auth') for r in rows),app=distribution(r['d'].get('app') for r in rows),invite_actions=distribution(action(e) for r in rows for e in r['ev'] if action(e)!='invite_open'),context_events=distribution(e['type'] for r in rows for e in r['ce']),
      room_view=sum(any(e['type']=='room_view' and e['mode']=='versus' for e in r['ce']) for r in rows),room_join=sum(any(e['type']=='room_join' and e['mode']=='versus' for e in r['ce']) for r in rows),room_create=sum(any(e['type']=='room_create' and e['mode']=='versus' for e in r['ce']) for r in rows),versus_play=sum(any(e['type']=='first_input' and e['mode']=='versus' for e in r['ce']) for r in rows),solo_play=sum(any(e['type']=='first_input' and e['mode'] not in ('versus','group') for e in r['ce']) for r in rows),client_error=sum(any(e['type']=='client_error' for e in r['ce']) for r in rows),
      escape_actions=distribution(e['d'].get('action') for r in rows for e in r['ce'] if e['type']=='escape_flow'),session_span_seconds=quantiles([(max([r['t']]+[e['t'] for e in r['ce']]+[e['t'] for e in r['ev']])-r['t'])/1000 for r in rows]),next_attempt_same_device_24h=sum(any(action(e) in attempts and 0<e['t']-r['end']<=DAY for e in byv[r['v']]) for r in rows))

non= [r for r in legacy_after if not r['attempted']]
legacy_no_detail=[]
for r in non:
    es=[e for e in byv[r['v']] if day(e['t'])==day(r['t'])]
    ce=[e for e in ctx[r['v']] if day(e['t'])==day(r['t']) and e['t']>=r['t']]
    legacy_no_detail.append(dict(v=r['v'],s='',t=r['t'],end=cut,d=es[0]['d'],ev=es,ce=ce))

def add_detail(rows):
    def after(r,typ): return [e for e in r['ce'] if e['type']==typ]
    errs=[r for r in rows if after(r,'client_error')]
    edges=[(r,e) for r in rows for e in escapes if e[0]==r['v'] and e[0] not in bad and e[1] not in bad and e[3] and r['t']-10000<=e[2]<=min(r['end'],r['t']+30*60000) and r['t']-10000<=e[3]<=r['t']+30*60000]
    destok=[(r,e) for r,e in edges if any(action(x)=='invite_join_ok' and r['t']-10000<=x['t']<=r['t']+30*60000 for x in byv.get(e[1],[]))]
    first=lambda v:min([e['t'] for e in ctx[v]]+[e['t'] for e in byv[v]])
    return dict(n=len(rows),client_error_episodes=len(errs),client_error_first_delay_seconds=quantiles([(after(r,'client_error')[0]['t']-r['t'])/1000 for r in errs]),client_error_browsers=distribution(r['d'].get('browserContext') for r in errs),first_seen_within_5m=sum(0<=r['t']-first(r['v'])<=5*60000 for r in rows),existing_before_day=sum(day(first(r['v']))<day(r['t']) for r in rows),server_recorded_browser_redemptions=len(edges),redemption_source_devices=len({r['v'] for r,e in edges}),redemptions_same_visitor=sum(e[0]==e[1] for r,e in edges),redemptions_with_dest_join_ok=len(destok),redemptions_with_dest_join_ok_source_devices=len({r['v'] for r,e in destok}),client_error_screens=distribution(e['d'].get('screen') for r in errs for e in after(r,'client_error')))

# Correct for the directly recorded in-app -> external-browser transfer only.
# This is not a deduplication of humans across unrelated devices/installations.
parent={}
def root(v):
    parent.setdefault(v,v)
    if parent[v]!=v: parent[v]=root(parent[v])
    return parent[v]
for a,b,created,redeemed,inapp in escapes:
    if a and b and redeemed and redeemed<=cut and a not in bad and b not in bad:parent[root(b)]=root(a)
merged=C.defaultdict(list)
for v,es in byv.items():merged[root(v)].extend(es)
merged_legacy=[]
for es in merged.values():
    es.sort(key=lambda e:e['t'])
    opens=[e for e in es if action(e) in opening]
    if not opens or opens[0]['t']<start:continue
    first=opens[0];same=[e for e in es if day(e['t'])==day(first['t'])]
    fail=[e for e in same if action(e)=='invite_join_failed']
    merged_legacy.append(dict(t=first['t'],attempted=any(action(e) in attempts for e in same),failed=bool(fail),ok=any(action(e)=='invite_join_ok' for e in same),first_error=(fail[0]['d'].get('inviteError','missing')+':'+str(fail[0]['d'].get('failDetail'))) if fail else None))
legacy_first_fails=[next(e for e in byv[r['v']] if day(e['t'])==day(r['t']) and action(e)=='invite_join_failed') for r in legacy_after if r['failed']]

output=dict(snapshotAtVN=stamp(cut),lastReceivedAtVN=stamp(manifest['lastReceivedAt']),missing=manifest['missing'],filter_identity_count=len(qa),excluded_invite_devices=excluded_devices,
 legacy_before=summary([r for r in legacy if day(r['t'])<day(rel)]),legacy_after=summary(legacy_after),legacy_no_attempt=no_attempt(legacy_no_detail),
 episodes_after=summary(episodes),episodes_by_day={d:summary([r for r in episodes if stamp(r['t'])[:10]==d]) for d in sorted({stamp(r['t'])[:10] for r in episodes})},
 episodes_by_browser={b:summary([r for r in episodes if str(r['d'].get('browserContext'))==b]) for b in sorted({str(r['d'].get('browserContext')) for r in episodes})},
 failures_all=failure_stats(failure_events),failures_by_detail={k:failure_stats(v) for k,v in groups.items()},
 failures_link_only=failure_stats([e for e in failure_events if e['d'].get('joinVia')=='link']),legacy_first_failure_join_via=distribution(e['d'].get('joinVia') for e in legacy_first_fails),
 merged_browser_transfer_legacy_after=summary([r for r in merged_legacy if day(r['t'])>=day(rel)]),
 no_attempt_episodes=no_attempt(no),no_attempt_by_browser={b:no_attempt([r for r in no if str(r['d'].get('browserContext'))==b]) for b in sorted({str(r['d'].get('browserContext')) for r in no})},
 legacy_no_attempt_detail=add_detail(legacy_no_detail),episode_no_attempt_detail=add_detail(no),episode_attempt_detail=add_detail([r for r in episodes if r['attempted']]),
 invite_actions_after=distribution(action(e) for e in invites if e['t']>=rel),
 failure_hour_vn=distribution(stamp(e['t'])[:13] for e in failure_events),
 fail_to_ok_seconds=quantiles([(next(e['t'] for e in r['oks'] if e['t']>=r['fail'][0]['t'])-r['fail'][0]['t'])/1000 for r in episodes if r['failed'] and any(e['t']>=r['fail'][0]['t'] for e in r['oks'])]),
 open_to_first_attempt_seconds=quantiles([(r['join'][0]['t']-r['t'])/1000 for r in episodes if r['join']]),
 limitations=['An episode is a tracking-session/time window, not a room: exported invite telemetry has no room code or room identifier.','other_person means a different server owner identity; it does not establish a third human.','unknown is not proof of restart: remembered close reasons are in RAM, expire after 30 minutes, and are capped at 1000.','No-attempt means no recorded accepted join intent; no name-field or raw join-button event exists.','Same-session later success can involve a different room.','Legacy first-day cohorts differ from visits and failed attempts.'])
(OUT/'aggregate.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:output[k] for k in ('snapshotAtVN','lastReceivedAtVN','legacy_before','legacy_after','episodes_after','failures_all')},ensure_ascii=False,indent=2))
