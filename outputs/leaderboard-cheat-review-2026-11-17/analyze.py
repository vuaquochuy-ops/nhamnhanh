"""Deduplicate question telemetry by (visitor, play, n); store identities only in work/."""
import json,pathlib,collections,statistics,re,datetime
ROOT=pathlib.Path(__file__).resolve().parents[2];P=ROOT/'work/analytics/cheat-review-20261117'
people=json.loads((P/'people.json').read_text());runs=json.loads((P/'runs.json').read_text())
flags={r['identity'] for r in json.loads((P/'flags.json').read_text()) if r['is_test']}
qa=set(re.findall(r'\b[a-f0-9]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
plays={};visitor_users=collections.defaultdict(set)
for line in (P/'events.jsonl').open():
 e=json.loads(line);u=e['user_id'];v=e['visitor'];play=e['play']
 if u:visitor_users[v].add(u)
 if not play:continue
 d=json.loads(e['data'])
 if e['type'] not in ['start','finish','quit','first_submit','first_input','heartbeat','tower_save','ranked_match_end'] and not d.get('questions'):continue
 k=(v,play)
 if k not in plays:plays[k]={'visitor':v,'play':play,'users':set(),'mode':e['mode'],'start':None,'end':None,'qs':{},'firstAt':e['occurred'],'lastAt':e['occurred'],'browser':None,'events':0,'rules':None,'conflicts':0}
 a=plays[k];a['events']+=1
 if u:a['users'].add(u)
 a['firstAt']=min(a['firstAt'],e['occurred']);a['lastAt']=max(a['lastAt'],e['occurred'])
 a['browser']=d.get('browser',a['browser']);a['rules']=d.get('rules',a['rules'])
 if e['type']=='start' and (a['start'] is None or e['occurred']<a['start']['at']):a['start']={'at':e['occurred'],'received':e['received'],'data':d}
 if e['type']=='finish':a['end']={'at':e['occurred'],'received':e['received'],'data':d}
 for q in d.get('questions',[]):
  n=q['n'];q={**q,'eventAt':e['occurred']}
  if n not in a['qs']:a['qs'][n]=q
  elif any(a['qs'][n].get(f)!=q.get(f) for f in ['ms','outcome','skill']):a['conflicts']+=1

def quant(x,p):return sorted(x)[round((len(x)-1)*p)] if x else None
out=[]
for a in plays.values():
 us=a.pop('users');v=a['visitor'];u=next(iter(us)) if len(us)==1 else None
 if not u and len(visitor_users[v])==1:u=next(iter(visitor_users[v]));link='visitor'
 else:link='authenticated' if u else 'ambiguous'
 if u not in people:continue
 qs=sorted(a.pop('qs').values(),key=lambda q:q['n']);good=[q for q in qs if q['outcome']=='correct'];times=[q['ms'] for q in good];freq=collections.Counter(times);most=freq.most_common(1)
 hard=[q for q in good if q.get('d',0)>=3]
 a.update(user=u,link=link,name=people[u]['name'],test=(u in flags or v in flags or 'u:'+u in flags or 'g:'+v in flags or u in qa or v in qa),nq=len(qs),ok=len(good),wrong=sum(q['outcome']=='wrong' for q in qs),median=statistics.median(times) if times else None,p10=quant(times,.1),p90=quant(times,.9),under200=sum(t<200 for t in times),under400=sum(t<400 for t in times),hardN=len(hard),hardMedian=statistics.median([q['ms'] for q in hard]) if hard else None,mostTime=most[0][0] if most else None,mostN=most[0][1] if most else 0,questions=qs)
 out.append(a)
(P/'plays.json').write_text(json.dumps(out,ensure_ascii=False))
byuser=collections.defaultdict(list)
for a in out:byuser[a['user']].append(a)
print('plays',len(out),'test plays',sum(a['test'] for a in out),'questions',sum(a['nq'] for a in out))
print('SUSPICIOUS TIMING (triage, not a verdict)')
ranked=sorted([a for a in out if a['ok']>=15 and not a['test']],key=lambda a:(a['median'], -a['nq']))
for a in ranked[:45]:
 print(json.dumps({k:a[k] for k in ['name','mode','rules','play','link','nq','ok','wrong','median','p10','p90','under200','hardN','hardMedian','mostTime','mostN']},ensure_ascii=False))
