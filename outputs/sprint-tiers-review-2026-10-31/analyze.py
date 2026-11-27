import sqlite3,json,statistics,math,collections,datetime,pathlib
import argparse
parser=argparse.ArgumentParser(description='Read-only Sprint v3 analysis; writes aggregates only.')
parser.add_argument('--db',required=True,type=pathlib.Path)
parser.add_argument('--out',default=pathlib.Path(__file__).parent,type=pathlib.Path)
args=parser.parse_args();DB=str(args.db.resolve());OUT=args.out.resolve();OUT.mkdir(parents=True,exist_ok=True)
c=sqlite3.connect('file:'+DB+'?mode=ro',uri=True);c.row_factory=sqlite3.Row
manifest=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);now=manifest['snapshotAt'];DAY=86400000;V='sprint-mastery-v3'
def day(t):return (int(t)+7*3600000)//DAY
def stamp(t):return datetime.datetime.fromtimestamp(t/1000,datetime.timezone(datetime.timedelta(hours=7))).isoformat()
def stats(a):
 a=sorted(x for x in a if x is not None and math.isfinite(x))
 def p(q):
  if not a:return None
  x=(len(a)-1)*q;lo=int(x);hi=math.ceil(x);return round(a[lo]+(a[hi]-a[lo])*(x-lo),3)
 return dict(n=len(a),median=p(.5),p90=p(.9),mean=round(statistics.mean(a),3) if a else None)
def rate(a,b):return dict(n=a,den=b,pct=round(100*a/b,2) if b else None)
flags=list(c.execute('select identity,is_test from research_flags'));bad={r['identity'] for r in flags if r['is_test']}
excluded={r[0] for r in c.execute('select distinct e.visitor from research_flags f join research_events e on (f.identity=e.visitor or f.identity=e.user_id) where f.is_test=1')}
A=[dict(r) for r in c.execute('select * from sprint_mastery_attempts') if r['version']==V and r['owner'][2:] not in bad];byticket={a['ticket']:a for a in A}
S=[dict(r) for r in c.execute('select * from sprint_mastery_state') if r['owner'][2:] not in bad]
plays={};firstvisit={};gamedays=collections.defaultdict(set);sprintdays=collections.defaultdict(set);device_modes=collections.defaultdict(list);appcounts=collections.Counter();types=collections.Counter()
for row in c.execute("select visitor,user_id,session,play,type,mode,occurred,device,data from research_events where type in ('visit','first_input') or mode='sprint' order by occurred,event"):
 e=dict(row);v=e['visitor'];t=e['occurred'];ty=e['type']
 if v in excluded or t>now:continue
 if ty=='visit':firstvisit[v]=min(firstvisit.get(v,t),t)
 if ty=='first_input':
  gamedays[v].add(day(t));device_modes[v].append((t,e['mode']))
  if e['mode']=='sprint':sprintdays[v].add(day(t))
 if e['mode']!='sprint' or not e['play']:continue
 types[ty]+=1
 try:d=json.loads(e['data'] or '{}')
 except:continue
 k=(v,e['play']);p=plays.setdefault(k,dict(v=v,play=e['play'],start=None,input=None,end=None,result=None,qs={},active=None))
 if ty=='start' and p['start'] is None:p['start']={**e,'d':d};appcounts[d.get('app','unknown')]+=1
 if ty=='first_input' and p['input'] is None:p['input']=t
 if ty in ('finish','quit') and p['end'] is None:p['end']=dict(type=ty,t=t,d=d)
 if ty=='result_view' and p['result'] is None:p['result']=dict(t=t,d=d)
 if isinstance(d.get('activeMs'),(float,int)):p['active']=max(p['active'] or 0,d['activeMs'])
 for q in d.get('questions',[]):
  if isinstance(q,dict) and 'n' in q:p['qs'][q['n']]=q
P=[p for p in plays.values() if p['start'] and p['start']['d'].get('masteryVersion')==V]
entered=[p for p in P if p['input'] is not None];bydevice=collections.defaultdict(list)
for p in P:bydevice[p['v']].append(p)
for arr in bydevice.values():arr.sort(key=lambda p:p['start']['occurred'])
server=[];client=[];skills=[];byowner=collections.defaultdict(list)
for a in A:
 if a['activated']:byowner[a['owner']].append(a)
for arr in byowner.values():arr.sort(key=lambda a:(a['activated'],a['ticket']))
for tier in range(1,6):
 rows=[a for a in A if a['tier']==tier];act=[a for a in rows if a['activated']];fin=[a for a in act if a['status']=='finished'];prom=[a for a in fin if a['promoted_to'] or a['completed_now']]
 owners={a['owner'] for a in act};op={o:sorted([a for a in act if a['owner']==o],key=lambda a:(a['activated'],a['ticket'])) for o in owners}
 promoted={a['owner'] for a in prom};ordinals=[];first_to_p=[]
 for o in promoted:
  pr=next(a for a in op[o] if a['promoted_to'] or a['completed_now']);ordinals.append(op[o].index(pr)+1);first_to_p.append(((pr['finished_at'] or pr['activated'])-op[o][0]['activated'])/3600000)
 mature={o for o,arr in op.items() if now-arr[0]['activated']>=7*DAY}
 within7={o for o in mature if any((a['promoted_to'] or a['completed_now']) and (a['finished_at'] or a['activated'])<=op[o][0]['activated']+7*DAY for a in op[o])}
 prev={o:[a for a in arr if a['status']=='finished'] for o,arr in op.items()};improvements=[(rs[0]['duration']-min(a['duration'] for a in rs[1:]))/1000 for rs in prev.values() if len(rs)>=3]
 week=[a for a in act if a['activated']>=now-7*DAY]
 next_started={o for o in promoted if any(a['tier']==tier+1 for a in byowner[o])}
 server.append(dict(tier=tier,owners_started=len(owners),owners_finished=len(prev)-sum(not x for x in prev.values()),activated=len(act),finished=len(fin),uncompleted_ticket=len(act)-len(fin),reserved=len(rows)-len(act),passed=len([a for a in fin if a['passed']]),pass_per_finish=rate(sum(a['passed'] for a in fin),len(fin)),finish_per_ticket=rate(len(fin),len(act)),duration_seconds=stats([a['duration']/1000 for a in fin]),owners_promoted=len(promoted),promoted_per_started=rate(len(promoted),len(owners)),mature7_promoted=rate(len(within7),len(mature)),attempts_to_promote=stats(ordinals),hours_to_promote=stats(first_to_p),next_started=len(next_started),last7_owners=len({a['owner'] for a in week}),last7_attempts=len(week),improvement_first_to_best_later_3plus_seconds=stats(improvements),owner_attempts=stats([len(x) for x in op.values()])))
 ps=[p for p in P if p['start']['d'].get('sprintTier')==tier];ins=[p for p in ps if p['input']];f=[p for p in ps if p['end'] and p['end']['type']=='finish'];q=[p for p in ps if p['end'] and p['end']['type']=='quit'];un=[p for p in ps if not p['end']];replay=[]
 for p in f:
  at=(p['result'] or p['end'])['t']
  if now<at+30000:continue
  replay.append(any(n['input'] and n['play']!=p['play'] and at<=n['input']<=at+30000 and (n['start']['d'].get('activationSession') or n['start']['session'])==(p['start']['d'].get('activationSession') or p['start']['session']) for n in bydevice[p['v']]))
 cohorts=[]
 for v in {p['v'] for p in ins}:
  first=min(p['input'] for p in ins if p['v']==v);ds=day(first)
  cohorts.append((v,ds,first))
 ret={}
 for dd in [1,7]:
  eligible=[(v,ds) for v,ds,t in cohorts if day(now)>ds+dd]
  ret['d'+str(dd)+'_sprint']=rate(sum(ds+dd in sprintdays[v] for v,ds in eligible),len(eligible));ret['d'+str(dd)+'_game']=rate(sum(ds+dd in gamedays[v] for v,ds in eligible),len(eligible))
 client.append(dict(tier=tier,devices_started=len({p['v'] for p in ps}),devices_input=len({p['v'] for p in ins}),starts=len(ps),input_plays=len(ins),finished=len(f),quit=len(q),restart=sum(p['end']['d'].get('reason')=='restart' for p in q),unresolved=len(un),no_input=sum(p['input'] is None for p in ps),finish_per_input=rate(sum(p['input'] is not None for p in f),len(ins)),quit_reasons=dict(collections.Counter(p['end']['d'].get('reason','unknown') for p in q)),quick_replay30=rate(sum(replay),len(replay)),retention_from_first_tier_input=ret,active_seconds=stats([p['active']/1000 for p in ps if p['active'] is not None])))
 sd=collections.defaultdict(list);sv=collections.defaultdict(set)
 for p in ps:
  for qq in p['qs'].values():
   if qq.get('skill'):sd[qq['skill']].append(qq);sv[qq['skill']].add(p['v'])
 for skill,qq in sd.items():
  counts=collections.Counter(x.get('outcome') for x in qq)
  skills.append(dict(tier=tier,skill=skill,devices=len(sv[skill]),n=len(qq),outcomes=dict(counts),error_pct=round(100*(counts['wrong']+counts['skip']+counts['timeout'])/len(qq),2),correct_ms=stats([x['ms'] for x in qq if x.get('outcome')=='correct'])))
# Pair each ticket with client plays, retaining distinct terminals.
tps=collections.defaultdict(list)
for p in P:
 tk=p['start']['d'].get('masteryTicket')
 if tk:tps[tk].append(p)
quality=dict(flags_rows=len(flags),excluded_devices=len(excluded),v3_client_starts=len(P),v3_client_input=len(entered),orphan_client_plays=sum(p['start'] is None for p in plays.values()),tickets_in_client=len(tps),reused_tickets=sum(len(ps)>1 for ps in tps.values()),plays_reusing_tickets=sum(len(ps) for ps in tps.values() if len(ps)>1),false_completion_if_ticket_join=sum(1 for tk,ps in tps.items() if tk in byticket and byticket[tk]['status']=='finished' for p in ps if not p['end'] or p['end']['type']!='finish'),client_apps=dict(appcounts))
# Behaviour after opening next tier / completing 5; same device via ticket owner association.
owner_devices=collections.defaultdict(set)
for tk,ps in tps.items():
 if tk in byticket:
  for p in ps:owner_devices[byticket[tk]['owner']].add(p['v'])
post=[]
for tier in range(1,6):
 anchors={}
 for a in A:
  if a['tier']==tier and (a['promoted_to'] or a['completed_now']):
   t=a['finished_at'] or a['activated'];o=a['owner'];anchors[o]=min(anchors.get(o,t),t)
 eligible7={o:t for o,t in anchors.items() if now>=t+7*DAY};eligible1={o:t for o,t in anchors.items() if now>=t+DAY}
 def returns(o,t,dd,mode='sprint'):
  return any(t+dd*DAY<=at<t+(dd+1)*DAY and (mode=='any' or mo==mode) for v in owner_devices[o] for at,mo in device_modes[v])
 # Exact rolling day 1 (24-48h); calendar D1 separately.
 d1={o:t for o,t in anchors.items() if day(now)>day(t)+1}
 next_try={o for o,t in anchors.items() if any(a['activated'] and a['activated']>=t and a['tier']==tier+1 for a in byowner[o])} if tier<5 else set()
 later={o for o,t in anchors.items() if any(a['activated'] and a['activated']>t for a in byowner[o])}
 post.append(dict(tier=tier,owners=len(anchors),mapped_devices=sum(bool(owner_devices[o]) for o in anchors),tried_next=len(next_try),any_server_sprint_after=len(later),calendar_d1_sprint=rate(sum(any(day(t)+1 in sprintdays[v] for v in owner_devices[o]) for o,t in d1.items()),len(d1)),calendar_d1_game=rate(sum(any(day(t)+1 in gamedays[v] for v in owner_devices[o]) for o,t in d1.items()),len(d1)),seven_day_eligible=len(eligible7),sprint_after_within7=rate(sum(any(a['activated'] and t<a['activated']<=t+7*DAY for a in byowner[o]) for o,t in eligible7.items()),len(eligible7))))
# First input cohorts preserve all observed prehistory, not only v3.
first_sprint={v:min(t for t,m in arr if m=='sprint') for v,arr in device_modes.items() if any(m=='sprint' for t,m in arr)}
rollout=int(c.execute("select value from sprint_mastery_meta where key='rollout:sprint-mastery-v3'").fetchone()[0]);cohorts=[]
for label,lo,hi in [('before_v3',0,rollout),('v3_first7days',rollout,rollout+7*DAY),('v3_after_first7',rollout+7*DAY,now),('all_v3',rollout,now)]:
 vs=[(v,t) for v,t in first_sprint.items() if lo<=t<hi]
 row=dict(label=label,devices=len(vs),new_to_game_same_day=sum(day(firstvisit.get(v,t))==day(t) for v,t in vs))
 for dd in [1,7]:
  eligible=[(v,t) for v,t in vs if day(now)>day(t)+dd and (label!='before_v3' or (day(t)+dd+1)*DAY-7*3600000<=rollout)]
  row['d'+str(dd)+'_sprint']=rate(sum(day(t)+dd in sprintdays[v] for v,t in eligible),len(eligible));row['d'+str(dd)+'_game']=rate(sum(day(t)+dd in gamedays[v] for v,t in eligible),len(eligible))
 cohorts.append(row)
boards=[dict(r) for r in c.execute("select sprint_tier tier,count(*) finishes,count(distinct user_id) accounts,sum(ranked) ranked_finishes from runs where mode='sprint' and mastery_version=? group by sprint_tier",(V,))]
result=dict(snapshotAtVN=stamp(now),lastReceivedAtVN=stamp(manifest['lastReceivedAt']),v3_rolloutVN=stamp(rollout),server=server,client=client,post_promotion=post,cohorts=cohorts,quality=quality,skills=skills,boards=boards,server_state=[dict(r) for r in c.execute('select tier,completed,count(*) n from sprint_mastery_state group by 1,2')])
(OUT/'aggregates.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))



extra={}
for tier in range(1,6):
 arr=[a for a in A if a['tier']==tier and a['activated']];cnt=collections.Counter(a['owner'] for a in arr);ns=sorted(cnt.values(),reverse=True)
 extra.setdefault('attempt_concentration',[]).append(dict(tier=tier,owners=len(cnt),attempts=len(arr),top1_pct=round(100*ns[0]/len(arr),2),top3_pct=round(100*sum(ns[:3])/len(arr),2)))
anchors={}
for a in A:
 if a['completed_now']:
  o=a['owner'];at=a['finished_at'] or a['activated'];anchors[o]=min(anchors.get(o,now),at)
post_counts=[];post_finished=[];durations=[];last7=0
for o,at in anchors.items():
 arr=[a for a in byowner[o] if a['activated']>at];post_counts.append(len(arr));post_finished.append(sum(a['status']=='finished' for a in arr));last7+=any(a['activated']>=now-7*DAY for a in arr)
 first=min(a['activated'] for a in byowner[o]);durations.append((at-first)/3600000)
extra['after_complete5']=dict(owners=len(anchors),continued=sum(n>0 for n in post_counts),attempts=sum(post_counts),finishes=sum(post_finished),active_after_completion_last7=last7,hours_first_v3_to_complete5=stats(durations))
# D1/D7 restricted to devices whose very first observed Sprint input is a v3 play.
pure=[]
for v,arr in bydevice.items():
 ins=[p for p in arr if p['input']]
 if not ins:continue
 p=min(ins,key=lambda p:p['input']);at=p['input']
 if at==first_sprint[v]:pure.append((v,at))
ret={'devices':len(pure)}
for dd in [1,7]:
 elig=[(v,at) for v,at in pure if day(now)>day(at)+dd]
 ret['d'+str(dd)+'_sprint']=rate(sum(day(at)+dd in sprintdays[v] for v,at in elig),len(elig));ret['d'+str(dd)+'_game']=rate(sum(day(at)+dd in gamedays[v] for v,at in elig),len(elig))
extra['first_ever_sprint_is_v3_retention']=ret
# Do people input at the just-opened tier? Window-aware device measures from first milestone.
for t in range(1,5):
 eligible={};inputs_any={};inputs7={}
 for a in A:
  if a['tier']!=t or not a['promoted_to']:continue
  o=a['owner'];at=a['finished_at'] or a['activated'];eligible[o]=min(eligible.get(o,now),at)
 for o,at in eligible.items():
  ps=[p for v in owner_devices[o] for p in bydevice[v] if p['input'] and p['input']>=at and p['start']['d'].get('sprintTier')==t+1]
  inputs_any[o]=bool(ps)
  if now>=at+7*DAY:inputs7[o]=any(p['input']<=at+7*DAY for p in ps)
 extra.setdefault('new_tier_actual_input',[]).append(dict(from_tier=t,observed_any=rate(sum(inputs_any.values()),len(inputs_any)),within7_mature=rate(sum(inputs7.values()),len(inputs7))))
# Numerical consistency, distinct server tickets, complete owner coverage.
assert len(byticket)==len(A)
assert all(x['finished']+x['uncompleted_ticket']==x['activated'] for x in server)
assert all(x['finished']+x['quit']+x['unresolved']==x['starts'] for x in client)
assert all(x['passed']<=x['finished']<=x['activated'] for x in server)
assert len(anchors)==len([r for r in c.execute('select * from sprint_mastery_completions where version=?',(V,))])
extra['checks']='passed: unique tickets, tier partition, client terminals, pass<=finish<=start, completion table parity'
result['extra']=extra
(OUT/'aggregates.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))


base={o for o,arr in byowner.items() if any(a['tier']==1 for a in arr)}
complete={o for o,arr in byowner.items() if any(a['completed_now'] for a in arr)}
full=[o for o in complete if byowner[o][0]['tier']==1]
minutes=[(min(a['finished_at'] or a['activated'] for a in byowner[o] if a['completed_now'])-byowner[o][0]['activated'])/60000 for o in full]
extra['tier1_journey']=dict(tier1_owners=len(base),tier1_owners_started5=sum(any(a['tier']==5 for a in byowner[o]) for o in base),tier1_owners_completed5=len(base&complete),completed5_starting_v3_at_tier1=len(full),minutes_first_tier1_to_complete5_median=statistics.median(minutes),minutes_first_tier1_to_complete5_min=min(minutes),minutes_first_tier1_to_complete5_max=max(minutes))
extra['verified_mastery_account_boards']=[dict(r) for r in c.execute("select r.sprint_tier tier,count(*) finishes,count(distinct r.user_id) accounts,sum(r.ranked) ranked_finishes from runs r join sprint_mastery_attempts a on a.ticket=r.id and a.version=r.mastery_version and a.tier=r.sprint_tier and a.status='finished' where r.mode='sprint' and r.mastery_version=? group by r.sprint_tier",(V,))]
(OUT/'aggregates.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(dict(ok=True,snapshotAtVN=result['snapshotAtVN'],lastReceivedAtVN=result['lastReceivedAtVN'],checks=extra['checks'],output=str(OUT/'aggregates.json')),ensure_ascii=False))
