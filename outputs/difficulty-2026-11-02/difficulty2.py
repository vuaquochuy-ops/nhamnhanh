import sqlite3,json,sys,re,collections,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
src=open(sys.argv[2]).read()
D={m.group(1):(float(m.group(2)),m.group(3)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+), name: '([^']+)'",src)}
# per visitor per skill (blitz+sprint only)
P=collections.defaultdict(lambda:collections.defaultdict(lambda:{'n':0,'ok':0,'ms':[]}))
M=collections.defaultdict(lambda:{'n':0,'ok':0,'sk':0,'ms':[]})
for vis,mode,k,n,ok,sk,ms in db.execute("select visitor,mode,skill,n,ok,sk,ms from skill_stats where mode in ('blitz','sprint')"):
    p=P[vis][k]; p['n']+=n; p['ok']+=ok
    ms=json.loads(ms) if ms else []
    p['ms']+=ms
    if mode=='sprint': m=M[k]; m['n']+=n; m['ok']+=ok; m['sk']+=sk; m['ms']+=ms
BASE=('C1','M1','C3','M2')
# within-player: ratio of skill median to own baseline median
R=collections.defaultdict(list); RA=collections.defaultdict(list)
for vis,sk in P.items():
    b=[x for k in BASE for x in sk[k]['ms']] if all(k in sk for k in BASE[:2]) else []
    if len(b)<10: continue
    bm=st.median(b); bacc=sum(sk[k]['ok'] for k in BASE if k in sk)/max(1,sum(sk[k]['n'] for k in BASE if k in sk))
    for k,v in sk.items():
        if k in BASE or len(v['ms'])<3 or v['n']<3: continue
        R[k].append(st.median(v['ms'])/bm); RA[k].append(v['ok']/v['n']-bacc)
allb=[x for vis,sk in P.items() for k in BASE for x in sk[k]['ms']]
popb=st.median(allb)/1000
print('baseline median s',round(popb,2))
rows=[]
for k,r in R.items():
    if len(r)<40 or k not in D: continue
    rel=st.median(r); dacc=st.median(RA[k])
    rows.append((k,D[k][0],len(r),rel,rel*popb,dacc,D[k][1]))
rows.sort(key=lambda x:x[1])
print(f"{'sk':5} {'d':>4} {'người':>6} {'x base':>7} {'giây':>5} {'Δđúng':>6} {'giây/d':>6}")
for k,d,n,rel,sec,da,name in rows: print(f"{k:5} {d:4.1f} {n:6} {rel:7.2f} {sec:5.2f} {da*100:5.0f}% {sec/d:6.2f}  {name}")
nn=len(rows); a=sorted(rows,key=lambda x:x[1]); b=sorted(rows,key=lambda x:x[4])
ra={r[0]:i for i,r in enumerate(a)}; rb={r[0]:i for i,r in enumerate(b)}
print('Spearman',round(1-6*sum((ra[k]-rb[k])**2 for k in ra)/(nn*(nn*nn-1)),2))
print('\nSPRINT skill mix (share of attempts):')
tot=sum(m['n'] for m in M.values())
for k,m in sorted(M.items(),key=lambda x:-x[1]['n'])[:20]:
    if k in D: print(f"  {k:4} {100*m['n']/tot:5.1f}%  đúng {100*m['ok']/m['n']:3.0f}%  med {st.median(m['ms'])/1000 if m['ms'] else 0:.2f}s  d {D[k][0]}")
