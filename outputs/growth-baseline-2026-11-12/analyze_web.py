"""Read-only web (non-native) baseline. Aggregates only; no identifiers written. Visitor != person."""
import sqlite3,json,re,datetime as dt,collections,statistics
from pathlib import Path
R=Path(__file__).resolve().parents[2]
c=sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
VN=dt.timezone(dt.timedelta(hours=7))
D=lambda t:dt.datetime.fromtimestamp(t/1000,VN).date()
today=D(m['snapshotAt']); cutoff=m['snapshotAt']
qa={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(R/'work/analytics/qa-test-identities.txt').read_text()))
types=collections.Counter(); bad=set(qa)
first={}; days=collections.defaultdict(set); plays={}; vis=set()
q=("select visitor,user_id,type,occurred,play,mode,json_extract(data,'$.activeMs') "
   "from research_events where received<=? and occurred<=? and (json_extract(data,'$.browser') is null or json_extract(data,'$.browser')!='native')")
for v,u,t,o,p,mode,a in c.execute(q,(cutoff,cutoff)):
 if not v:continue
 types[t]+=1; vis.add(v)
 if u in qa:bad.add(v)
 if t=='first_input':first[v]=min(first.get(v,o),o);days[v].add(D(o))
 if p and t in ('start','first_input','heartbeat','finish','quit'):
  x=plays.setdefault((v,p),dict(v=v,t=o,end=o,input=False,finish=False,active=0))
  x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['input']|=t=='first_input';x['finish']|=t=='finish'
  if isinstance(a,(int,float)) and 0<=a<=86400000:x['active']=max(x['active'],a)
for v in list(first):
 if v in bad:first.pop(v);days.pop(v,None)
pct=lambda a,b:round(100*a/b,2) if b else None
ratio=lambda a,b:dict(n=a,den=b,pct=pct(a,b))
def dist(a):
 a=sorted(a)
 return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2),p90=round(a[int((len(a)-1)*.9)],2)) if a else dict(n=0)
def ret_for(lo):
 out={}
 for k in [1,3,7,14,30]:
  vs=[v for v in first if (today-D(first[v])).days>=k+1 and D(first[v])>=lo]
  out['D'+str(k)]=ratio(sum(D(first[v])+dt.timedelta(days=k) in days[v] for v in vs),len(vs))
 return out
full=[x for x in plays.values() if D(x['t'])<today and x['v'] not in bad]; ps=[x for x in full if x['input']]
vp=collections.defaultdict(list)
for x in ps:vp[x['v']].append(x)
userdays=collections.defaultdict(float); sessions=[]; sp=[]; sess_per_day=collections.defaultdict(int)
for v,xs in vp.items():
 xs.sort(key=lambda x:x['t']); active=0; count=0; end=None; sd=None
 for x in xs:
  userdays[v,D(x['t'])]+=x['active']/60000
  if end is None or x['t']-end>=1800000:
   if count:sessions.append(active/60000);sp.append(count)
   active=0;count=0;sess_per_day[v,D(x['t'])]+=1
  active+=x['active'];count+=1;end=max(end or 0,x['end'])
 if count:sessions.append(active/60000);sp.append(count)
last=today-dt.timedelta(days=1)
act=lambda lo,hi:{v for v,ds in days.items() if any(lo<=d<=hi for d in ds)}
dau=len(act(last,last));mau=len(act(last-dt.timedelta(days=29),last))
cutoff30=today-dt.timedelta(days=30)
r30=[v for v in first if D(first[v])<today]
d1=lambda k:sum(sum(D(x['t'])==D(first[v]) for x in vp[v])>=k for v in r30)
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cutoff/1000,VN).isoformat(),last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),
 excluded_identities=len(qa),web_visitors_seen=len(vis),web_players_first_input=len(first),
 retention_all=ret_for(dt.date(2000,1,1)),retention_since_2026_11_01=ret_for(dt.date(2026,11,1)),
 activity=dict(day=str(last),dau=dau,mau=mau,dau_mau_pct=pct(dau,mau)),
 full_days=dict(plays_with_input=len(ps),finished=ratio(sum(x['finish'] for x in ps),len(ps)),
  session_active_minutes=dist(sessions),plays_per_session=dist(sp),
  active_minutes_per_player_day=dist(list(userdays.values())),sessions_per_player_day=dist(list(sess_per_day.values())),
  day1_ge2_plays=ratio(d1(2),len(r30)),day1_ge5_plays=ratio(d1(5),len(r30)),first_play_finished=None),
 event_types=dict(types.most_common(60)))
fp=[sorted(xs,key=lambda x:x['t'])[0] for v,xs in vp.items() if v in first]
out['full_days']['first_play_finished']=ratio(sum(x['finish'] for x in fp),len(fp))
print(json.dumps(out,ensure_ascii=False,indent=2))
