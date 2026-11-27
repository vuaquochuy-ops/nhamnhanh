import sqlite3,sys,json,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
fv={}
for v,o,src,br,dev in db.execute("select visitor,occurred,source,json_extract(data,'$.browser'),device from research_events where type='visit' and visitor!='' order by occurred"):
    if v in fv: continue
    try: s=json.loads(src) if src else {}
    except: s={}
    l=s.get('link') or ''
    k='Threads link' if l.startswith('thread') or l in('trang','donham','james','james1') else 'Zalo' if s.get('source')=='zalo' else 'friend invite' if s.get('source')=='friend' else 'Facebook link' if l in('facebookbio','reel') else 'no link' if not l else 'other link'
    fv[v]=(br or '?',dev,k,day(o))
print('First-visit source by first browser (mobile)')
t=collections.defaultdict(collections.Counter)
for v,(b,d,k,_) in fv.items():
    if d=='mobile': t[b][k]+=1
for b,c in t.items():
    n=sum(c.values()); print(f'  {b:7} n={n:5} '+', '.join(f'{k} {100*x/n:.0f}%' for k,x in c.most_common(4)))
print('\nThreads-link arrivals only, mobile: D1 by browser')
days=collections.defaultdict(set)
for v,o in db.execute("select visitor,occurred from research_events where visitor!='' and type in ('visit','game_visit','start')"): days[v].add(day(o))
SNAP=dt.date(2026,11,2); g=collections.defaultdict(lambda:[0,0])
for v,(b,d,k,d0) in fv.items():
    if d=='mobile' and k=='Threads link' and d0+dt.timedelta(days=1)<SNAP:
        g[b][0]+=1; g[b][1]+= d0+dt.timedelta(days=1) in days[v]
print('  ',{b:f'{100*x[1]/x[0]:.1f}% (n{x[0]})' for b,x in g.items() if x[0]>=50})
print('\nAccounts seen on >=2 visitors: does an in-app visitor later reappear as a Safari/Chrome visitor of same account?')
uv=collections.defaultdict(dict)
for u,v,o in db.execute("select user_id,visitor,min(occurred) from research_events where user_id is not null and user_id!='' and visitor!='' group by 1,2"): uv[u][v]=o
n_inapp=0; moved=0; moved_next=0
for u,vs in uv.items():
    ia=[(o,v) for v,o in vs.items() if v in fv and fv[v][0]=='other']
    if not ia: continue
    n_inapp+=1; o0=min(ia)[0]
    later=[(o,v) for v,o in vs.items() if v in fv and fv[v][0] in('safari','chrome') and o>o0]
    if later:
        moved+=1
        if (day(min(later)[0])-day(o0)).days<=1: moved_next+=1
print(f'  accounts with an in-app visitor: {n_inapp}; later seen on Safari/Chrome visitor: {moved} ({100*moved/max(1,n_inapp):.0f}%), within 1 day: {moved_next}')
# in-app visitors: how many logged in at all
ia=[v for v in fv if fv[v][0]=='other' and fv[v][1]=='mobile']
acct=set(v for (v,) in db.execute("select distinct visitor from research_events where user_id is not null and user_id!=''"))
print(f'  mobile in-app visitors with account: {100*sum(v in acct for v in ia)/len(ia):.1f}% of {len(ia)}')
# day0 depth and errors for in-app vs safari among Threads arrivals
err=set(v for (v,) in db.execute("select distinct visitor from research_events where type='client_error'"))
for b in ('other','safari','chrome'):
    vs=[v for v in fv if fv[v][0]==b and fv[v][1]=='mobile' and fv[v][2]=='Threads link']
    print(f'  {b}: Threads mobile visitors {len(vs)}, ever client_error {100*sum(v in err for v in vs)/len(vs):.1f}%')
