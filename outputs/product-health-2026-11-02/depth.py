import sqlite3,json,sys,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
inp=collections.defaultdict(set); first={}
for v,o in db.execute("select visitor,occurred from research_events where type='first_input' and visitor!='' order by occurred"):
    inp[v].add(day(o)); first.setdefault(v,day(o))
fin0=collections.Counter(); rst0=collections.Counter(); prac=set(); lay=set(); acct=set(); share=set(); prom=set()
for v,t,o,d in db.execute("select visitor,type,occurred,data from research_events where type in ('finish','quit','practice_flow','library_flow','layout_change','auth_flow','share','mastery_promote') and visitor!=''"):
    if v not in first: continue
    if day(o)!=first[v]: continue
    if t=='finish': fin0[v]+=1
    elif t=='quit' and '"restart"' in d: rst0[v]+=1
    elif t in('practice_flow','library_flow'): prac.add(v)
    elif t=='layout_change': lay.add(v)
    elif t=='auth_flow' and '"success"' in d: acct.add(v)
    elif t=='share': share.add(v)
    elif t=='mastery_promote': prom.add(v)
el=[v for v in first if first[v]+dt.timedelta(days=1)<SNAP]
def d1(vs):
    vs=list(vs); r=sum(1 for v in vs if first[v]+dt.timedelta(days=1) in inp[v]); return f'{r}/{len(vs)}={100*r/max(1,len(vs)):.1f}%'
def d7any(vs):
    vs=[v for v in vs if first[v]+dt.timedelta(days=7)<SNAP]; r=sum(1 for v in vs if any(first[v]<d<=first[v]+dt.timedelta(days=7) for d in inp[v])); return f'{r}/{len(vs)}={100*r/max(1,len(vs)):.1f}%'
print('D1 & any-return-7d by finishes on day0 (correlation only)')
for lo,hi,lab in [(0,0,'0'),(1,1,'1'),(2,3,'2-3'),(4,9,'4-9'),(10,10**9,'10+')]:
    g=[v for v in el if lo<=fin0[v]<=hi]; print(f'  {lab:5} D1 {d1(g):20} ret1-7 {d7any(g)}')
for lab,S_ in [('practice/library day0',prac),('layout_change day0',lay),('auth success day0',acct),('share day0',share),('mastery promote day0',prom)]:
    g=[v for v in el if v in S_]; h=[v for v in el if v not in S_]
    print(f'  {lab:22} yes D1 {d1(g):18} no D1 {d1(h)}')
print('restart day0 >=1:',d1([v for v in el if rst0[v]>0]),' none:',d1([v for v in el if rst0[v]==0 and fin0[v]>0]))
# account-level retention (user_id) using first_input
uf={}; ud=collections.defaultdict(set)
for u,o in db.execute("select user_id,occurred from research_events where type='first_input' and user_id is not null and user_id!='' order by occurred"):
    uf.setdefault(u,day(o)); ud[u].add(day(o))
for N in (1,7):
    e=[u for u in uf if uf[u]+dt.timedelta(days=N)<SNAP]; r=sum(1 for u in e if uf[u]+dt.timedelta(days=N) in ud[u])
    print(f'ACCOUNT D{N} (anchor first input as account) {r}/{len(e)}')
