"""Read-only native app aggregates. No identifiers or raw records are written."""
import sqlite3,json,re,datetime as dt,collections,statistics
from pathlib import Path
R=Path(__file__).resolve().parents[2]
c=sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
VN=dt.timezone(dt.timedelta(hours=7)); DAY=86400000
D=lambda t:dt.datetime.fromtimestamp(t/1000,VN).date()
T=lambda d:int(dt.datetime.combine(d,dt.time(),VN).timestamp()*1000)
today=D(m['snapshotAt']); cutoff=m['snapshotAt']
qa={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(R/'work/analytics/qa-test-identities.txt').read_text()))
rows=[]; bad=set(qa); native=set()
for v,u,t,occ,p,mode,s in c.execute('select visitor,user_id,type,occurred,play,mode,data from research_events where data like ? and received<=? and occurred<=?',('%"browser":"native"%',cutoff,cutoff)):
 if not v:continue
 native.add(v)
 if u in qa:bad.add(v)
 rows.append((v,u,t,occ,p,mode,s))
# Propagate known QA accounts across each native visitor's entire history.
for v in native:
 if any(u in qa for (u,) in c.execute('select distinct user_id from research_events where visitor=?',(v,))):bad.add(v)
first={}; days=collections.defaultdict(set); opened={}; opens=collections.defaultdict(set); accounts=set(); plays={}; types=collections.Counter(); ver=collections.Counter()
for v,u,t,o,p,mode,s in rows:
 if v in bad or u in qa:continue
 j=json.loads(s or '{}'); types[t]+=1
 opened[v]=min(opened.get(v,o),o); opens[v].add(D(o))
 if u:accounts.add(u)
 if t=='first_input':first[v]=min(first.get(v,o),o);days[v].add(D(o))
 if p and t in ('start','first_input','heartbeat','finish','quit'):
  x=plays.setdefault((v,p),dict(v=v,t=o,end=o,mode=mode,input=False,finish=False,quit=False,active=0))
  x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['input']|=t=='first_input';x['finish']|=t=='finish';x['quit']|=t=='quit'
  a=j.get('activeMs');
  if isinstance(a,(float,int)) and 0<=a<=86400000:x['active']=max(x['active'],a)
pct=lambda a,b:round(100*a/b,2) if b else None
ratio=lambda a,b:dict(n=a,den=b,pct=pct(a,b))
def dist(a):
 a=sorted(a)
 return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2),p90=round(a[int((len(a)-1)*.9)],2)) if a else dict(n=0)
ret={}
for k in [1,3,7,14,30]:
 vs=[v for v in first if (today-D(first[v])).days>=k+1]
 ret['D'+str(k)]=ratio(sum(D(first[v])+dt.timedelta(days=k) in days[v] for v in vs),len(vs))
vs=[v for v in first if (today-D(first[v])).days>=8]
ret['return_days1_7']=ratio(sum(any(1<=(d-D(first[v])).days<=7 for d in days[v]) for v in vs),len(vs))
full=[x for x in plays.values() if D(x['t'])<today]; ps=[x for x in full if x['input']]
vp=collections.defaultdict(list)
for x in ps:vp[x['v']].append(x)
userdays=collections.defaultdict(float); sessions=[]; sp=[]
for v,xs in vp.items():
 xs.sort(key=lambda x:x['t']); active=0; count=0; end=None
 for x in xs:
  userdays[v,D(x['t'])]+=x['active']/60000
  if end is not None and x['t']-end>=1800000:sessions.append(active/60000);sp.append(count);active=0;count=0
  active+=x['active'];count+=1;end=max(end or 0,x['end'])
 if count:sessions.append(active/60000);sp.append(count)
funnel={}
complete=[v for v in first if D(first[v])<today]
for k in [1,2,3,5,10]:funnel[str(k)]=ratio(sum(sum(D(x['t'])==D(first[v]) for x in vp[v])>=k for v in complete),len(complete))
coh=[]
for d in sorted({D(t) for t in first.values()}):
 vs=[v for v in first if D(first[v])==d]; z=dict(day=str(d),new_players=len(vs))
 for k in [1,3,7]:z['D'+str(k)]=ratio(sum(d+dt.timedelta(days=k) in days[v] for v in vs),len(vs)) if (today-d).days>=k+1 else None
 coh.append(z)
daily=[]
for i in range(14,-1,-1):
 d=today-dt.timedelta(days=i); a=[x for x in plays.values() if x['input'] and D(x['t'])==d]
 daily.append(dict(day=str(d),partial=d==today,opened=sum(d in ds for ds in opens.values()),players=sum(d in ds for ds in days.values()),new_opened=sum(D(t)==d for t in opened.values()),new_players=sum(D(t)==d for t in first.values()),plays=len(a),finished=sum(x['finish'] for x in a)))
last=today-dt.timedelta(days=1)
act=lambda lo,hi:{v for v,ds in days.items() if any(lo<=d<=hi for d in ds)}
dau=len(act(last,last));wau=len(act(last-dt.timedelta(days=6),last));mau=len(act(last-dt.timedelta(days=29),last))
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cutoff/1000,VN).isoformat(),last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),missing=m['missing'],excluded_identities=len(qa),excluded_native_visitors=len(native&bad),native_opened=len(opened),native_players=len(first),accounts= len(accounts),activation=ratio(len(first),len(opened)),retention=ret,cohorts=coh,daily=daily,activity=dict(day=str(last),dau=dau,wau=wau,mau=mau,dau_mau_pct=pct(dau,mau),dau_wau_pct=pct(dau,wau)),full_days=dict(plays_with_input=len(ps),finished=ratio(sum(x['finish'] for x in ps),len(ps)),play_active_minutes=dist([x['active']/60000 for x in ps]),session_active_minutes=dist(sessions),plays_per_session=dist(sp),active_minutes_per_player_day=dist(list(userdays.values())),first_day_play_depth=funnel,modes={mo:dict(plays=sum(x['mode']==mo for x in ps),players=len({x['v'] for x in ps if x['mode']==mo})) for mo in sorted({x['mode'] for x in ps if x['mode']})}),event_counts=dict(types))
print(json.dumps(out,ensure_ascii=False,indent=2))
