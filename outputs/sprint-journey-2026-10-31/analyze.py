"""Read-only journey analysis. Emits aggregates only; imports the tier analyzer for deduplicated plays."""
import sys,runpy,pathlib,json,collections,statistics,bisect
OUT=pathlib.Path(__file__).resolve().parent
DB=sys.argv[1] if len(sys.argv)>1 else '/private/tmp/nham-sprint-journey-20261031.sqlite'
sys.argv=['analyze.py','--db',DB,'--out',str(OUT)]
b=runpy.run_path(str(OUT.parent/'sprint-tiers-review-2026-10-31'/'analyze.py'))
globals().update({k:b[k] for k in ['c','now','DAY','V','P','A','plays','bydevice','byowner','byticket','owner_devices','sprintdays','gamedays','device_modes','rate','stats','stamp','excluded']})
# First observed Sprint start in full history; then restrict to v3 tier 1.
first={}
for p in plays.values():
 if p['start'] and (p['v'] not in first or p['start']['occurred']<first[p['v']]['start']['occurred']):first[p['v']]=p
new=[p for p in first.values() if p['start']['d'].get('masteryVersion')==V and p['start']['d'].get('sprintTier')==1]
new24=[p for p in new if now>=p['start']['occurred']+DAY]
first_status=collections.Counter();recover=collections.defaultdict(list)
for p in new24:
 at=p['start']['occurred'];rs=[r for r in bydevice[p['v']] if at<=r['start']['occurred']<at+DAY]
 status='no_input' if not p['input'] or p['input']>=at+DAY else 'finish' if p['end'] and p['end']['t']<at+DAY and p['end']['type']=='finish' else 'restart' if p['end'] and p['end']['d'].get('reason')=='restart' else 'other_quit' if p['end'] else 'unresolved'
 first_status[status]+=1
 recover[status].append(dict(input24=any(r['input'] and r['input']<at+DAY for r in rs),finish24=any(r['end'] and r['end']['type']=='finish' and r['end']['t']<at+DAY for r in rs),second_input24=sum(bool(r['input'] and r['input']<at+DAY) for r in rs)>=2,plays24=len(rs)))
first_rows=[dict(status=k,devices=len(rs),with_input24=sum(x['input24'] for x in rs),finish24=rate(sum(x['finish24'] for x in rs),len(rs)),second_input24=rate(sum(x['second_input24'] for x in rs),len(rs))) for k,rs in recover.items()]
client_first=dict(new_observed_devices=len(new),mature24_devices=len(new24),first_play=first_rows)
for mins in [30,1440]:
 counts=collections.Counter();attempts=[];time_to_finish=[]
 for p in new24:
  v=p['v'];at=p['start']['occurred'];hi=at+mins*60000;rs=[r for r in bydevice[v] if at<=r['start']['occurred']<hi]
  countinput=sum(bool(r['input'] and r['input']<hi) for r in rs);fs=[r for r in rs if r['end'] and r['end']['type']=='finish' and r['end']['t']<hi]
  counts['input']+=countinput>0;counts['finished']+=len(fs)>0;counts['two_input_plays']+=countinput>=2
  if fs:
   f=min(fs,key=lambda r:r['end']['t']);time_to_finish.append((f['end']['t']-at)/60000);attempts.append(rs.index(f)+1)
 client_first[str(mins)+'min']=dict(devices=len(new24),**counts,attempts_to_first_completion=stats(attempts),minutes_to_first_completion=stats(time_to_finish))
# Fixed owner windows from first activated tier1, SAME horizon for all milestone rows.
base={o:min(a['activated'] for a in arr if a['tier']==1) for o,arr in byowner.items() if any(a['tier']==1 for a in arr)}
windows=[]
for days in [1,7]:
 eligible={o:at for o,at in base.items() if now>=at+days*DAY};counts=collections.Counter();segments=collections.Counter();best_nonpass=[];near=collections.Counter();first_values=[];best_values=[]
 for o,at in eligible.items():
  hi=at+days*DAY;rs=[a for a in byowner[o] if at<=a['activated']<hi];fin=[a for a in rs if a['status']=='finished' and (a['finished_at'] or a['activated'])<hi];t1=[a for a in fin if a['tier']==1];passed=[a for a in t1 if a['passed']];prom=[a for a in fin if a['promoted_to'] or a['completed_now']]
  counts['started1']+=1;counts['finished1']+=bool(t1);counts['passed1_once']+=bool(passed)
  for t in range(1,6):
   counts['started'+str(t)]+=any(a['tier']==t for a in rs) if t>1 else 0
   counts['cleared'+str(t)]+=any(a['tier']==t for a in prom)
  if not t1:seg='no_finish1'
  elif not passed:seg='finish1_never_pass'
  elif not any(a['tier']==1 for a in prom):seg='pass1_once_no_promotion'
  elif any(a['tier']==5 and a['completed_now'] for a in prom):seg='complete5'
  else:seg='stopped_at_tier'+str(max(a['tier'] for a in rs))
  segments[seg]+=1
  if t1:
   first_values.append(t1[0]['duration']/1000);best_values.append(min(a['duration'] for a in t1)/1000)
  if t1 and not passed:
   best=min(a['duration'] for a in t1)/1000;best_nonpass.append(best);near['45_to_50' if best<=50 else '50_to_60' if best<=60 else 'above60']+=1
 assert sum(segments.values())==len(eligible)
 windows.append(dict(days=days,owners=len(eligible),milestones=dict(counts),exclusive_segments=dict(segments),never_pass_best1_seconds=stats(best_nonpass),never_pass_best1_bands=dict(near),first_completed1_seconds=stats(first_values),best_completed1_seconds=stats(best_values)))
# Per-tier cohort enough 7d from entering tier: disjoint stuck segments.
tier_segments=[]
for tier in range(1,6):
 groups={o:sorted([a for a in arr if a['tier']==tier],key=lambda a:a['activated']) for o,arr in byowner.items() if any(a['tier']==tier for a in arr)}
 groups={o:rs for o,rs in groups.items() if now>=rs[0]['activated']+7*DAY}
 counts=collections.Counter();attempts=collections.defaultdict(list);loss=collections.Counter()
 for o,rs in groups.items():
  at=rs[0]['activated'];hi=at+7*DAY;rs=[a for a in rs if a['activated']<hi];fs=[a for a in rs if a['status']=='finished' and (a['finished_at'] or a['activated'])<hi];ps=[a for a in fs if a['passed']];pr=[a for a in fs if a['promoted_to'] or a['completed_now']]
  seg='cleared' if pr else 'passed_once_not_cleared' if ps else 'finished_never_pass' if fs else 'never_finished'
  counts[seg]+=1;attempts[seg].append(len(rs))
  if ps and not pr:
   pt=min(a['finished_at'] or a['activated'] for a in ps);later=[a for a in rs if a['activated']>pt];loss['pass_once_not_cleared']+=1;loss['tried_again_after_pass']+=bool(later)
   observed_reset=False
   for a in later:
    try:st=json.loads(a['before_state'] or 'null')
    except:st=None
    if st and st.get('passes')==0:observed_reset=True
   loss['observed_later_zero_passes_before_start']+=observed_reset
 tier_segments.append(dict(tier=tier,owners=len(groups),segments=dict(counts),attempts_by_segment={k:stats(v) for k,v in attempts.items()},after_single_pass_not_cleared=dict(loss)))
# Extra measured events: practice recovery and leaderboard, no inferred screens when absent.
events=collections.defaultdict(list);library_visits=collections.defaultdict(list);measures_since=None
for r in c.execute("select visitor,play,type,mode,occurred,data from research_events where type in ('library_flow','screen_view','result_action','mastery_view') order by occurred,event"):
 if r['visitor'] in excluded or r['occurred']>now:continue
 try:d=json.loads(r['data'] or '{}')
 except:continue
 e=dict(t=r['occurred'],type=r['type'],mode=r['mode'],play=r['play'],d=d);events[r['visitor']].append(e)
 if r['type']=='library_flow' and isinstance(d.get('library'),dict):
  lib=d['library'];e['lib']=lib;library_visits[(r['visitor'],lib.get('visit'))].append(e)
  measures_since=min(measures_since or e['t'],e['t'])
# Exact result->library sourcePlay is used, only after measurement exists.
exact_practice=[]
for (v,visit),es in library_visits.items():
 opens=[e for e in es if e['lib'].get('action')=='open' and e['lib'].get('source')=='result'];
 if not opens:continue
 op=opens[0];source=plays.get((v,op['lib'].get('sourcePlay')))
 if not source or not source['start'] or source['start']['d'].get('masteryVersion')!=V:continue
 exact_practice.append(dict(v=v,visit=visit,t=op['t'],source=source,events=es))
# Denominator: v3 result views on same client app instrumented for library, enough 30m.
results=[p for p in P if p['result'] and p['start']['d'].get('app')=='2026-10-27-library-measure-v1' and now>=p['result']['t']+30*60000]
result_visitors={p['v'] for p in results};
# Build server attempts for associated library visits. Use client visit + visitor, not guest owner identity guesses.
la=collections.defaultdict(list)
for r in c.execute('select visitor,visit,attempt,created,data from training_library_events order by created,id'):
 if r['visitor'] in excluded or r['created']>now:continue
 d=json.loads(r['data']);la[(r['visitor'],r['visit'])].append(dict(t=r['created'],attempt=r['attempt'],d=d))
practice=collections.Counter();course=collections.Counter();return_times=[]
for x in exact_practice:
 v=x['v'];es=x['events'];srv=la[(v,x['visit'])];at=x['t'];practice['visits']+=1
 practice['selected']+=any(e['lib'].get('action')=='select' for e in es)
 practice['client_input']+=any(e['lib'].get('action')=='first_input' for e in es)
 practice['server_started']+=any(e['d'].get('action')=='START' for e in srv)
 practice['server_answered']+=any(e['d'].get('action') in ('SUBMIT','CHOOSE','CHOOSE_MULTIPLE','TIMEOUT') for e in srv)
 practice['server_terminal']+=any(e['d'].get('terminal') for e in srv)
 practice['exam_passed']+=any(e['d'].get('terminal') and e['d'].get('phase')=='exam' and e['d'].get('passed') for e in srv)
 for e in srv:
  if e['d'].get('action')=='START':course[e['d'].get('course')]+=1
 inputs=[t for t,m in device_modes[v] if t>at and m=='sprint']
 if now>=at+DAY:
  practice['eligible24']+=1;practice['sprint_input_within24']+=any(t<at+DAY for t in inputs)
 if inputs:return_times.append((min(inputs)-at)/60000)
# Denominator subset exact linking, dedup result plays and device counts.
linked_results={(x['v'],x['source']['play']) for x in exact_practice if x['source']['result'] and x['t']<=x['source']['result']['t']+30*60000}
practice_summary=dict(measurementSinceVN=stamp(measures_since) if measures_since else None,result_view_plays=len(results),result_view_devices=len(result_visitors),linked_open_result_plays=len({(v,p) for v,p in linked_results if any(r['v']==v and r['play']==p for r in results)}),linked_visits=len(exact_practice),linked_devices=len({x['v'] for x in exact_practice}),visit_funnel=dict(practice),courses_started=dict(course),minutes_to_any_later_sprint_input=stats(return_times))
# Result->leaderboard <=30m same device and activation session where available. Count observed only.
board=[]
for tier in range(1,6):
 rs=[p for p in results if p['start']['d'].get('sprintTier')==tier];seen=[]
 for p in rs:
  at=p['result']['t'];seen.append(any(e['type']=='screen_view' and e['d'].get('screen')=='leaderboard' and at<=e['t']<=at+30*60000 for e in events[p['v']]))
 board.append(dict(tier=tier,result_plays=len(rs),board_seen_within30min=rate(sum(seen),len(seen))))
# First 30m state vs next-day return, descriptive segmentation avoids mixing late achievements with earlier return.
segments_return=collections.defaultdict(list)
for p in new:
 at=p['start']['occurred'];v=p['v'];d0=(at+7*3600000)//DAY
 if (now+7*3600000)//DAY<=d0+1 or (at+30*60000+7*3600000)//DAY!=d0:continue
 hi=at+30*60000;rs=[r for r in bydevice[v] if at<=r['start']['occurred']<hi];fs=[r for r in rs if r['end'] and r['end']['type']=='finish' and r['end']['t']<hi]
 ts={r['start']['d'].get('masteryTicket') for r in rs};aa=[byticket[t] for t in ts if t in byticket];fin=[a for a in aa if a['status']=='finished' and (a['finished_at'] or a['activated'])<hi]
 seg='opened2' if any(a['tier']==1 and a['promoted_to'] for a in fin) else 'one_pass_no_open2' if any(a['tier']==1 and a['passed'] for a in fin) else 'finished_no_pass' if fs else 'input_no_finish' if any(r['input'] and r['input']<hi for r in rs) else 'no_input'
 segments_return[seg].append((d0+1 in sprintdays[v],d0+1 in gamedays[v]))
ret=[dict(first30min_segment=k,devices=len(xs),d1_sprint=rate(sum(x[0] for x in xs),len(xs)),d1_game=rate(sum(x[1] for x in xs),len(xs))) for k,xs in segments_return.items()]
result=dict(snapshotAtVN=stamp(now),lastReceivedAtVN=b['result']['lastReceivedAtVN'],quality=b['result']['quality'],client_first=client_first,owner_windows=windows,tier_segments=tier_segments,practice_recovery=practice_summary,leaderboard=board,first30min_vs_D1=ret)
# Additional recovery quality checks; all output remains aggregate.
rec=collections.Counter();lastpages=collections.Counter();insets=collections.Counter();loadstates=collections.Counter()
for x in exact_practice:
 es=x['events'];srv=la[(x['v'],x['visit'])];selected=any(e['lib'].get('action')=='select' for e in es);answer=any(e['d'].get('action') in ('SUBMIT','CHOOSE','CHOOSE_MULTIPLE','TIMEOUT') for e in srv)
 inset=('selected' if selected else 'no_select')+('_answered' if answer else '_no_answer');insets[inset]+=1
 if not answer:
  rec['no_answer_visits']+=1;rec['with_error_or_retry']+=any(e['lib'].get('action') in ('error','retry') or e['lib'].get('state')=='error' for e in es)
  views=[e['lib'].get('page') for e in es if e['lib'].get('page')]
  if views:lastpages[views[-1]]+=1
 for e in es:
  if e['lib'].get('action')=='load':loadstates[e['lib'].get('state','unknown')]+=1
result['practice_recovery']['quality']=dict(no_answer=dict(rec),no_answer_lastpage=dict(lastpages),select_answer_cross=dict(insets),load_states=dict(loadstates))
clicks=[]
for tier in range(1,6):
 rs=[p for p in results if p['start']['d'].get('sprintTier')==tier];num=0
 for p in rs:
  at=p['result']['t'];num+=any(e['type']=='result_action' and e['play']==p['play'] and e['d'].get('action')=='leaderboard' and at<=e['t']<=at+30*60000 for e in events[p['v']])
 clicks.append(dict(tier=tier,direct_result_leaderboard_click=rate(num,len(rs))))
result['leaderboard_direct']=clicks
# Audit the strict early ladder; activated high tiers need not imply each prior transition was recorded (claims/legacy merge).
result['checks']=['exclusive owner segments sum to each mature cohort','first-play categories sum to 24h mature device cohort','server/client counts kept separate','practice sourcePlay exact join; no inference of improved game performance']
assert sum(x['devices'] for x in first_rows)==len(new24)
(OUT/'journey.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False,indent=2))
