import sqlite3,sys,json,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
arr={i:c for i,c in db.execute("select id,created from research_arrivals")}
first={}; seen_days=collections.defaultdict(dict); firstarr={}
for v,o,src,br in db.execute("select visitor,occurred,source,json_extract(data,'$.browser') from research_events where visitor!='' and type in ('visit','game_visit','start') order by occurred"):
    d=day(o)
    try: s=json.loads(src) if src else {}
    except: s={}
    a=s.get('arrival')
    if v not in first: first[v]=d; firstarr[v]=a
    if d not in seen_days[v]: seen_days[v][d]=(s,a,br)
C=collections.Counter(); CB=collections.Counter()
for v,dd in seen_days.items():
    for d,(s,a,br) in dd.items():
        if d==first[v]: continue
        if a:
            k='same arrival as first visit (reopened old tab/URL)' if a==firstarr[v] else ('new click, link created that day' if a in arr and day(arr[a])==d else 'other older arrival')
        elif s.get('medium')=='group_invite' or s.get('source')=='friend': k='friend/group invite link'
        else: k='direct (no link: bookmark/typed/home screen)'
        C[k]+=1; CB[br]+=1
t=sum(C.values()); print('Return days (visitor-days after first day):',t)
for k,c in C.most_common(): print(f'  {k}: {100*c/t:.0f}%')
print('  browser on return days:',{k:f'{100*c/t:.0f}%' for k,c in CB.most_common(6)})
# share of first-day visitors whose browser is 'other' (in-app) and their D1
fb={}
for v,br in db.execute("select visitor,json_extract(data,'$.browser') from research_events where type='visit' and visitor!='' group by visitor having occurred=min(occurred)"): fb[v]=br
SNAP=dt.date(2026,11,2)
g=collections.defaultdict(lambda:[0,0])
for v in first:
    if first[v]+dt.timedelta(days=1)>=SNAP: continue
    b=fb.get(v) or '?'; g[b][0]+=1; g[b][1]+= (first[v]+dt.timedelta(days=1)) in seen_days[v]
print('D1 (any visit) by first browser:',{k:f'{100*b/a:.1f}% (n{a})' for k,(a,b) in sorted(g.items(),key=lambda x:-x[1][0])})
dev={v:d for v,d in db.execute("select visitor,device from research_events where visitor!='' group by visitor having occurred=min(occurred)")}
fin0=collections.Counter()
for v,o in db.execute("select visitor,occurred from research_events where type='finish' and visitor!=''"):
    if v in first and day(o)==first[v]: fin0[v]+=1
print('\nD1/D7 (any visit) and day-0 finishes by device x first browser')
g=collections.defaultdict(lambda:[0,0,0,0,[]])
for v in first:
    k=(dev.get(v),fb.get(v) or '?'); x=g[k]
    if first[v]+dt.timedelta(days=1)<SNAP: x[0]+=1; x[1]+=(first[v]+dt.timedelta(days=1)) in seen_days[v]; x[4].append(fin0[v])
    if first[v]+dt.timedelta(days=7)<SNAP: x[2]+=1; x[3]+=(first[v]+dt.timedelta(days=7)) in seen_days[v]
import statistics as st
for k,x in sorted(g.items(),key=lambda kv:-kv[1][0]):
    if x[0]<100: continue
    print(f'  {k[0]:8} {k[1]:7} n={x[0]:5} D1 {100*x[1]/x[0]:5.1f}% D7 {100*x[3]/max(1,x[2]):4.1f}% (n{x[2]}) | day0 finishes mean {st.mean(x[4]):.1f}, >=5: {100*sum(1 for f in x[4] if f>=5)/len(x[4]):.0f}%')
