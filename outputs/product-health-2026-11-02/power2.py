import sqlite3,json,sys,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
d0={}; days=collections.defaultdict(set); f0=collections.defaultdict(collections.Counter); s7={}; prac0=set(); acct0=set(); pb0=collections.Counter()
for v,t,mode,o,data,uid in db.execute("select visitor,type,mode,occurred,data,user_id from research_events where visitor!='' and type in ('first_input','finish','library_flow','practice_flow') order by occurred"):
    dd=day(o)
    if t=='first_input': d0.setdefault(v,dd); days[v].add(dd); continue
    if v not in d0 or dd!=d0[v]: continue
    if t=='finish':
        f0[v][mode]+=1
        if uid: acct0.add(v)
        x=json.loads(data)
        if x.get('rules')=='s7' and x.get('ms') and v not in s7: s7[v]=x['ms']/1000
    else: prac0.add(v)
el=[v for v in d0 if d0[v]+dt.timedelta(days=7)<SNAP]
ret=lambda v: any(d0[v]<d<=d0[v]+dt.timedelta(days=7) for d in days[v])
def r(vs): vs=list(vs); n=len(vs); k=sum(map(ret,vs)); return f'{100*k/n:4.0f}% (n={n})' if n>=20 else f'  - (n={n})'
print('Return within 7d, cohort first play <= 25/10 | baseline',r(el))
print('\nBy first Sprint s7 time (skill) x modes finished on day0')
bk=[(0,45,'<45s'),(45,55,'45-55s'),(55,70,'55-70s'),(70,999,'>70s')]
for lo,hi,lab in bk:
    g=[v for v in el if v in s7 and lo<=s7[v]<hi]
    print(f' {lab:7} all {r(g)} | 1 mode {r(v for v in g if len(f0[v])==1)} | 2+ modes {r(v for v in g if len(f0[v])>=2)}')
print('\nBy day0 finishes x modes')
for lo,hi,lab in [(1,2,'1-2'),(3,5,'3-5'),(6,10,'6-10'),(11,999,'11+')]:
    g=[v for v in el if lo<=sum(f0[v].values())<=hi]
    print(f' fins {lab:5} 1 mode {r(v for v in g if len(f0[v])==1)} | 2+ modes {r(v for v in g if len(f0[v])>=2)} | blitz played {r(v for v in g if f0[v]["blitz"])} | no blitz {r(v for v in g if not f0[v]["blitz"])}')
print('\nSprint-first players, day0 finishes 3-10: blitz on day0?')
g=[v for v in el if 3<=sum(f0[v].values())<=10 and f0[v]['sprint']]
print(' with blitz',r(v for v in g if f0[v]['blitz']),' sprint-only',r(v for v in g if set(f0[v])=={'sprint'}), ' with zen',r(v for v in g if f0[v]['zen']),' with versus/group',r(v for v in g if f0[v]['versus'] or f0[v]['group']))
print(' practice day0',r(v for v in g if v in prac0),' no',r(v for v in g if v not in prac0))
print(' account day0',r(v for v in g if v in acct0),' no',r(v for v in g if v not in acct0))
print('\nCandidate aha: day0 >=5 finishes AND >=2 modes')
aha=lambda v: sum(f0[v].values())>=5 and len(f0[v])>=2
allp=[v for v in d0]
print(' share of all activated', f'{100*sum(map(aha,allp))/len(allp):.1f}% ({sum(map(aha,allp))}/{len(allp)})')
print(' return7d aha',r(v for v in el if aha(v)),' not',r(v for v in el if not aha(v)))
