import sqlite3,json
from pathlib import Path
db=sqlite3.connect(Path('analytics/latest.sqlite').resolve().as_uri()+'?mode=ro',uri=True)
tests={r[0] for r in db.execute("select identity from research_flags where is_test=1")}
cut=1794119592155-7*86400*1000
rows=db.execute("""select visitor,user_id,data,occurred from research_events
 where type='start' and mode='sprint' and occurred>=? """,(cut,)).fetchall()
from collections import Counter,defaultdict
c=Counter();vis=defaultdict(set);day=defaultdict(Counter)
for v,u,d,o in rows:
  if v in tests or (u and u in tests): continue
  x=json.loads(d)
  if x.get('browser')=='native': continue
  if x.get('origin')=='challenge' or x.get('entry')=='challenge': continue
  if x.get('sprintTier',1) not in (1,None) and 'masteryTicket' in x: pass
  has='masteryTicket' in x
  auth=x.get('auth','?')
  c[(has,auth)]+=1; vis[(has,auth)].add(v)
  import datetime
  dd=datetime.datetime.utcfromtimestamp(o/1000+7*3600).strftime('%m-%d')
  day[dd][has]+=1
tot=sum(c.values())
print('web sprint starts 7d',tot)
for k in sorted(c): print('hasTicket=%s auth=%s starts=%d visitors=%d'%(k[0],k[1],c[k],len(vis[k])))
allv=set().union(*vis.values()); nov=set().union(*[vis[k] for k in vis if not k[0]])
print('visitors total',len(allv),'visitors with >=1 no-ticket start',len(nov))
for d in sorted(day): print(d, 'ticket',day[d][True],'noTicket',day[d][False])
seg=Counter();segn=Counter()
for v,u,d,o in rows:
  if v in tests or (u and u in tests): continue
  x=json.loads(d)
  if x.get('browser')=='native' or x.get('origin')=='challenge': continue
  k=('inapp' if x.get('inApp') else 'browser')+'/'+str(x.get('displayMode'))
  seg[k]+=1; segn[k]+= 'masteryTicket' not in x
print('--- theo nơi mở')
for k in seg: print(k,'starts',seg[k],'noTicket',segn[k],'%.1f%%'%(100*segn[k]/seg[k]))
