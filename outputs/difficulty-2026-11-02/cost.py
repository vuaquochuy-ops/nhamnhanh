import sqlite3,json,sys,re,collections,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
D0={m.group(1):float(m.group(2)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+)",open(sys.argv[2]).read())}
def agg(modes):
    A=collections.defaultdict(lambda:{'n':0,'ok':0,'sk':0,'ms':[]})
    for k,n,ok,sk,ms in db.execute(f"select skill,n,ok,sk,ms from skill_stats where mode in ({modes})"):
        a=A[k]; a['n']+=n; a['ok']+=ok; a['sk']+=sk; a['ms']+=json.loads(ms or '[]')
    return A
B=agg("'sprint','blitz'"); Sp=agg("'sprint'")
ok=lambda a: a and a['ok']>=200 and len(a['ms'])>=100
newd={}
for k,d in D0.items():
    a=B.get(k)
    newd[k]=round(st.median(a['ms'])/1000/(a['ok']/a['n']),2) if ok(a) else None
r=st.median([newd[k]/D0[k] for k in D0 if newd[k]])
for k in D0:
    if newd[k] is None: newd[k]=round(D0[k]*r,2)
json.dump(newd,open('newd.json','w'))
def cost(k,stat='median'):
    a=Sp.get(k)
    if not ok(a): a=B.get(k)
    f=st.median if stat=='median' else st.mean
    t=f(a['ms'])/1000; w=(a['n']-a['ok']-a['sk'])/a['ok']; s=a['sk']/a['ok']
    return t+w*(t+2)+s*3
for name in sys.argv[3:]:
    mix=json.load(open(name)); tot=sum(mix.values()); runs=tot/20
    print(name, 'median-based', round(sum(c*cost(k) for k,c in mix.items())/runs,1),'s | mean-based', round(sum(c*cost(k,'mean') for k,c in mix.items())/runs,1),'s | per run:',{k:round(c/runs,1) for k,c in sorted(mix.items(),key=lambda x:-x[1])})
