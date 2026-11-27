"""Read-only weekly baseline 04-10/11/2026 (VN days), web vs native. Aggregates only. Visitor != person."""
import sqlite3,json,re,datetime as dt,collections,statistics
from pathlib import Path
R=Path(__file__).resolve().parents[2]
c=sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
VN=dt.timezone(dt.timedelta(hours=7))
D=lambda t:dt.datetime.fromtimestamp(t/1000,VN).date()
today=D(m['snapshotAt']); cutoff=m['snapshotAt']
W0,W1=dt.date(2026,11,4),dt.date(2026,11,10)
qa={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(R/'work/analytics/qa-test-identities.txt').read_text()))
S={'web':dict(first={},days=collections.defaultdict(set),plays={},bad=set(qa)),'native':dict(first={},days=collections.defaultdict(set),plays={},bad=set(qa))}
q=("select visitor,user_id,type,occurred,play,json_extract(data,'$.activeMs'),"
   "case when json_extract(data,'$.browser')='native' then 'native' else 'web' end "
   "from research_events where received<=? and occurred<=? and type in ('first_input','start','heartbeat','finish','quit')")
for v,u,t,o,p,a,seg in c.execute(q,(cutoff,cutoff)):
 if not v:continue
 s=S[seg]
 if u in qa:s['bad'].add(v)
 if t=='first_input':s['first'][v]=min(s['first'].get(v,o),o);s['days'][v].add(D(o))
 if p:
  x=s['plays'].setdefault((v,p),dict(v=v,t=o,end=o,input=False,finish=False,active=0))
  x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['input']|=t=='first_input';x['finish']|=t=='finish'
  if isinstance(a,(int,float)) and 0<=a<=86400000:x['active']=max(x['active'],a)
pct=lambda a,b:round(100*a/b,2) if b else None
def dist(a):
 a=sorted(a)
 return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2)) if a else dict(n=0)
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cutoff/1000,VN).isoformat(),week=[str(W0),str(W1)])
for seg,s in S.items():
 first={v:t for v,t in s['first'].items() if v not in s['bad']}; days={v:d for v,d in s['days'].items() if v in first}
 rng=[W0+dt.timedelta(days=i) for i in range((W1-W0).days+1)]
 dau=[sum(d in ds for ds in days.values()) for d in rng]
 wau={v for v,ds in days.items() if any(W0<=d<=W1 for d in ds)}
 mau={v for v,ds in days.items() if any(W1-dt.timedelta(days=29)<=d<=W1 for d in ds)}
 newp=[v for v,t in first.items() if W0<=D(t)<=W1]
 def ret(k,lo,hi):
  vs=[v for v in first if lo<=D(first[v])<=hi and D(first[v])+dt.timedelta(days=k)<=W1]
  return dict(n=sum(D(first[v])+dt.timedelta(days=k) in days[v] for v in vs),den=len(vs),pct=pct(sum(D(first[v])+dt.timedelta(days=k) in days[v] for v in vs),len(vs)))
 ps=[x for x in s['plays'].values() if x['input'] and x['v'] not in s['bad'] and W0<=D(x['t'])<=W1]
 vp=collections.defaultdict(list)
 for x in ps:vp[x['v']].append(x)
 ud=collections.defaultdict(float); sess=[]; sp=[]; spd=collections.defaultdict(int)
 for v,xs in vp.items():
  xs.sort(key=lambda x:x['t']);act=0;cnt=0;end=None
  for x in xs:
   ud[v,D(x['t'])]+=x['active']/60000
   if end is None or x['t']-end>=1800000:
    if cnt:sess.append(act/60000);sp.append(cnt)
    act=0;cnt=0;spd[v,D(x['t'])]+=1
   act+=x['active'];cnt+=1;end=max(end or 0,x['end'])
  if cnt:sess.append(act/60000);sp.append(cnt)
 allp=collections.defaultdict(list)
 for x in s['plays'].values():
  if x['input'] and x['v'] in first:allp[x['v']].append(x)
 def d1plays(k):
  return sum(sum(D(x['t'])==D(first[v]) for x in allp[v])>=k for v in newp)
 fp=[sorted(allp[v],key=lambda x:x['t'])[0] for v in newp if allp[v]]
 out[seg]=dict(avg_dau=round(statistics.mean(dau),1),peak_dau=max(dau),daily_dau=dict(zip(map(str,rng),dau)),wau=len(wau),mau_30d=len(mau),
  dau_mau_pct=pct(round(statistics.mean(dau)),len(mau)),new_players=len(newp),
  d1=ret(1,W0,W1),d3=ret(3,W0,W1),d7=ret(7,W0,W1),plays=len(ps),finish_pct=pct(sum(x['finish'] for x in ps),len(ps)),
  sessions_per_player_day=dist(list(spd.values())),minutes_per_player_day=dist(list(ud.values())),session_minutes=dist(sess),plays_per_session=dist(sp),
  new_ge2_plays_day1=dict(n=d1plays(2),den=len(newp),pct=pct(d1plays(2),len(newp))),new_ge5_plays_day1=dict(n=d1plays(5),den=len(newp),pct=pct(d1plays(5),len(newp))),
  first_play_finished=dict(n=sum(x['finish'] for x in fp),den=len(fp),pct=pct(sum(x['finish'] for x in fp),len(fp))))
print(json.dumps(out,ensure_ascii=False,indent=1))
