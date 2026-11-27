import sqlite3,json,collections,datetime as dt,sys
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
first={}; act=collections.defaultdict(set); arr=collections.defaultdict(dict)
for v,t,o,src in db.execute("select visitor,type,occurred,source from research_events where type in ('visit','first_input') and visitor!='' order by occurred"):
    d=day(o)
    if v not in first: first[v]=d
    if t=='first_input': act[d].add(v)
    if t=='visit':
        try: s=json.loads(src or '{}')
        except: s={}
        arr[(v,d)].setdefault('a',s.get('arrival')); arr[(v,d)].setdefault('l',s.get('link') or s.get('source') or '-')
firstarr={}
for (v,d),x in sorted(arr.items(),key=lambda k:k[0][1]):
    firstarr.setdefault(v,x.get('a'))
new=collections.Counter(v_d for v_d in first.values())
print('ngày     mới  cũ-quay-lại  cũ-qua-link-mới  link mới nhiều nhất')
for d in sorted(act):
    if d<dt.date(2026,10,10): continue
    old=[v for v in act[d] if first[v]<d]
    vianew=[v for v in old if arr.get((v,d),{}).get('a') and arr[(v,d)]['a']!=firstarr.get(v)]
    links=collections.Counter(arr[(v,d)]['l'] for v in vianew)
    nnew=sum(1 for v in act[d] if first[v]==d)
    print(d, f'{nnew:5} {len(old):8} {len(vianew):10}  ', links.most_common(2))
