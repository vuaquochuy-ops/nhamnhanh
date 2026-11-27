import sqlite3,sys,json,collections,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
seq=collections.defaultdict(list)
for v,t,m,o,d in db.execute("select visitor,type,mode,occurred,data from research_events where visitor!='' and type in ('start','finish') order by occurred"):
    if t=='start': seq[v].append(['S',m,o,None])
    else:
        x=json.loads(d); seq[v].append(['F',m,o,x.get('sprintTier') if m=='sprint' else None])
# for each sprint finish with tier: stuck count = consecutive sprint finishes at same tier so far (reset on tier change)
R=collections.defaultdict(collections.Counter)
share=collections.defaultdict(lambda:[0,0])
for v,ev in seq.items():
    tier=None; stuck=0
    for i,e in enumerate(ev):
        if e[0]=='F' and e[1]=='sprint' and e[3]:
            if e[3]!=tier: tier=e[3]; stuck=0
            stuck+=1
            nxt=next((f for f in ev[i+1:] if f[0]=='S'),None)
            b='1' if stuck==1 else '2-3' if stuck<=3 else '4-8' if stuck<=8 else '9+'
            key=(min(tier,4) if tier<4 else 4, b)
            if nxt is None or nxt[2]-e[2]>5*60000: R[key]['stop']+=1
            else: R[key][nxt[1]]+=1
        if tier and e[0]=='S' and e[1] in('sprint','blitz'):
            share[min(tier,4)][0]+=1; share[min(tier,4)][1]+= e[1]=='blitz'
print('Next play after a sprint finish, by tier and # sprint finishes at that tier so far (5-min window)')
for tier in (1,2,3,4):
    for b in ('1','2-3','4-8','9+'):
        c=R[(tier,b)]; n=sum(c.values())
        if n<30: continue
        print(f'  tier{tier if tier<4 else "4-5"} finishes@tier {b:4} n={n:5} sprint {100*c["sprint"]/n:3.0f}% blitz {100*c["blitz"]/n:3.0f}% other {100*(n-c["sprint"]-c["blitz"]-c["stop"])/n:3.0f}% stop {100*c["stop"]/n:3.0f}%')
print('Blitz share of sprint+blitz starts while current tier =', {k:f'{100*b/a:.0f}% (n{a})' for k,(a,b) in sorted(share.items())})
