import sqlite3,json,sys,re,collections,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
src=open(sys.argv[2]).read()
D={m.group(1):(float(m.group(2)),m.group(3)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+), name: '([^']+)'",src)}
mode_filter=sys.argv[3] if len(sys.argv)>3 else None
A=collections.defaultdict(lambda:{'n':0,'ok':0,'sk':0,'ms':[],'vis':set()})
q="select visitor,mode,skill,n,ok,sk,ms from skill_stats"+(" where mode=?" if mode_filter else "")
for vis,mode,sk_,n,ok,sk,ms in db.execute(q,(mode_filter,) if mode_filter else ()):
    a=A[sk_]; a['n']+=n; a['ok']+=ok; a['sk']+=sk; a['vis'].add(vis)
    try: a['ms']+=json.loads(ms)
    except: pass
rows=[]
for k,a in A.items():
    if k not in D or a['n']<300 or len(a['ms'])<100: continue
    d,name=D[k]; med=st.median(a['ms'])/1000
    acc=a['ok']/a['n']; wrong=(a['n']-a['ok']-a['sk'])/a['n']
    # thời gian hiệu dụng: thời gian câu đúng / tỷ lệ đúng (phạt sai)
    eff=med/acc if acc else 99
    rows.append((k,name,d,a['n'],len(a['vis']),acc,a['sk']/a['n'],wrong,med,eff))
rows.sort(key=lambda r:r[2])
print(f"{'skill':5} {'d':>5} {'n':>7} {'ng':>5} {'đúng':>6} {'bỏ':>5} {'sai':>5} {'med s':>6} {'eff s':>6} {'eff/d':>6}  name")
for k,name,d,n,v,acc,sk,w,med,eff in rows:
    print(f"{k:5} {d:5.1f} {n:7} {v:5} {acc*100:5.0f}% {sk*100:4.0f}% {w*100:4.0f}% {med:6.2f} {eff:6.2f} {eff/d:6.2f}  {name}")
# rank comparison
import itertools
bd=sorted(rows,key=lambda r:r[2]); be=sorted(rows,key=lambda r:r[9])
rd={r[0]:i for i,r in enumerate(bd)}; re_={r[0]:i for i,r in enumerate(be)}
nn=len(rows)
rho=1-6*sum((rd[k]-re_[k])**2 for k in rd)/(nn*(nn*nn-1))
print('Spearman d vs eff:',round(rho,2),'skills',nn)
print('BIGGEST UNDER-RATED (eff/d high):',[ (r[0],round(r[9]/r[2],2)) for r in sorted(rows,key=lambda r:-r[9]/r[2])[:10]])
print('BIGGEST OVER-RATED (eff/d low):',[ (r[0],round(r[9]/r[2],2)) for r in sorted(rows,key=lambda r:r[9]/r[2])[:10]])
