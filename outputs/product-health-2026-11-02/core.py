import sqlite3,json,sys,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7))
def day(ms): return dt.datetime.fromtimestamp(ms/1000,TZ).date()
SNAP=dt.date(2026,11,2)
V=collections.defaultdict(lambda: {'first':None,'src':None,'dev':None,'start':None,'input':None,'finish':None,'days':set(),'fin_days':set(),'modes_start':collections.Counter(),'modes_fin':collections.Counter(),'auth':0,'nfin':0,'nstart':0})
q="select visitor,user_id,type,mode,occurred,source,device from research_events where visitor is not null and visitor!='' order by occurred"
for vis,uid,t,mode,occ,src,dev in db.execute(q):
    v=V[vis]
    if v['first'] is None:
        v['first']=occ; v['dev']=dev
        try: s=json.loads(src) if src else {}
        except: s={}
        v['src']=s.get('link') or s.get('source') or ('(none)')
    if uid: v['auth']=1
    if t=='start':
        v['nstart']+=1; v['modes_start'][mode]+=1
        if v['start'] is None: v['start']=occ
    elif t=='first_input':
        if v['input'] is None: v['input']=occ
        v['days'].add(day(occ))
    elif t=='finish':
        v['nfin']+=1; v['modes_fin'][mode]+=1
        if v['finish'] is None: v['finish']=occ
        v['fin_days'].add(day(occ))
print('visitors',len(V))
# cohort by first-seen week
H=3600*1000
def pct(a,b): return f'{a}/{b}={100*a/b:.1f}%' if b else '-'
# Funnel overall (visitors first seen <= 10-31 so 24h window full)
cut=dt.datetime(2026,11,1,9,40,tzinfo=TZ).timestamp()*1000
el=[v for v in V.values() if v['first']<=cut]
n=len(el)
st=sum(1 for v in el if v['start'] and v['start']-v['first']<=24*H)
inp=sum(1 for v in el if v['input'] and v['input']-v['first']<=24*H)
fin=sum(1 for v in el if v['finish'] and v['finish']-v['first']<=24*H)
print('FUNNEL 24h (first seen >=24h ago): n',n,'start',pct(st,n),'input',pct(inp,n),'finish',pct(fin,n))
# by device
for d in ['mobile','desktop']:
    e=[v for v in el if v['dev']==d]; m=len(e)
    print(' ',d,m,'input',pct(sum(1 for v in e if v['input'] and v['input']-v['first']<=24*H),m),'finish',pct(sum(1 for v in e if v['finish'] and v['finish']-v['first']<=24*H),m))
# by source top
cnt=collections.Counter(v['src'] for v in el)
print('SOURCES (first-touch, visitors first seen >=24h ago)')
for s,c in cnt.most_common(15):
    e=[v for v in el if v['src']==s]
    a=[v for v in e if v['input']]
    print(f'  {s:14} n={c:5} input24h {pct(sum(1 for v in e if v["input"] and v["input"]-v["first"]<=24*H),c)} finish24h {pct(sum(1 for v in e if v["finish"] and v["finish"]-v["first"]<=24*H),c)}')
# Retention anchored on first input day (VN). Return = first_input on day+N
print('RETENTION (anchor=VN day of first first_input; return=any first_input that VN day)')
def ret(N, group=None):
    elig=[v for v in V.values() if v['input'] and day(v['input'])+dt.timedelta(days=N) < SNAP]
    if group: elig=[v for v in elig if group(v)]
    r=sum(1 for v in elig if day(v['input'])+dt.timedelta(days=N) in v['days'])
    return pct(r,len(elig))
for N in (1,3,7): print(f'  D{N}', ret(N))
# D1+ any return within 7d
elig=[v for v in V.values() if v['input'] and day(v['input'])+dt.timedelta(days=7) < SNAP]
r=sum(1 for v in elig if any(day(v['input'])<d<=day(v['input'])+dt.timedelta(days=7) for d in v['days']))
print('  any return days1-7', pct(r,len(elig)))
# by week of anchor
print('RETENTION by anchor week')
wk=collections.defaultdict(list)
for v in V.values():
    if v['input']:
        a=day(v['input']); wk[a-dt.timedelta(days=a.weekday())].append(v)
for w in sorted(wk):
    vs=wk[w]
    out=[]
    for N in (1,3,7):
        e=[v for v in vs if day(v['input'])+dt.timedelta(days=N)<SNAP]
        r=sum(1 for v in e if day(v['input'])+dt.timedelta(days=N) in v['days'])
        out.append(f'D{N} {pct(r,len(e))}')
    print(' ',w,'new activated',len(vs),' | '.join(out))
# Retention by first mode played & by first-day depth
fm={}
for vis,mode in db.execute("select visitor, mode from research_events where type='start' group by visitor having occurred=min(occurred)"):
    fm[vis]=mode
groups=collections.defaultdict(list)
for k,v in V.items():
    if v['input']: groups[fm.get(k)].append(v)
for m,vs in groups.items():
    for N in (1,7):
        e=[v for v in vs if day(v['input'])+dt.timedelta(days=N)<SNAP]
        r=sum(1 for v in e if day(v['input'])+dt.timedelta(days=N) in v['days'])
        print(f'   first={m} D{N} {pct(r,len(e))}')
# daily new activated visitors
print('DAILY new visitors / activated(first_input) ')
nd=collections.Counter(day(v['first']) for v in V.values()); ad=collections.Counter(day(v['input']) for v in V.values() if v['input'])
act=collections.Counter()
for v in V.values():
    for d in v['days']: act[d]+=1
for d in sorted(nd): print(' ',d,nd[d],ad[d],'DAU(input)',act[d])
