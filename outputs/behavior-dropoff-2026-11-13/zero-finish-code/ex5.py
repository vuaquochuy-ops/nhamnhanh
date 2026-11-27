import sqlite3, json, collections, datetime as dt
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
db = sqlite3.connect('file:zero.sqlite?mode=ro', uri=True)
plays=collections.defaultdict(lambda: dict(g=None,q={},end=None,lo=None,first=None))
for g,v,u,s,p,t,m,o,rc,ver,src,dev,data in db.execute("select * from ev where mode='sprint' and play is not null order by visitor,occurred"):
    d=json.loads(data) if data else {}
    P=plays[(v,p)]; P['g']=g
    if t=='start': P['first']=o
    for q in (d.get('questions') or []): P['q'][q['n']]=q
    if t in('quit','page_exit'): P['end']=t; P['lo']=d.get('lastOutcome')
    if t=='finish': P['fin']=True
pct=lambda a,n:f"{100*a/n:.1f}%"
# per skill over all plays: n, wrong rate, median ms ; split by group & by finished
S=collections.defaultdict(lambda:{'zero':[0,0,[]],'ctrl':[0,0,[]]})
for P in plays.values():
    for q in P['q'].values():
        a=S[q['skill']][P['g']]; a[0]+=1; a[1]+= q['outcome']=='wrong'; a[2].append(q['ms'])
print('skill: n_zero, sai% zero | n_ctrl, sai% ctrl | median ms zero/ctrl')
rows=[]
for k,x in S.items():
    z,c=x['zero'],x['ctrl']
    if z[0]>=150 and c[0]>=150:
        zm=sorted(z[2])[len(z[2])//2]; cm=sorted(c[2])[len(c[2])//2]
        rows.append((z[1]/z[0]/(c[1]/c[0]) if c[1] else 0,k,z[0],z[1]/z[0],c[0],c[1]/c[0],zm,cm))
rows.sort(reverse=True)
for r in rows[:12]: print(f"{r[1]:4s} zero n={r[2]} sai {100*r[3]:.1f}% | ctrl n={r[4]} sai {100*r[5]:.1f}% | ms {r[6]}/{r[7]}  (x{r[0]:.2f})")
# Câu cuối trả lời trước khi rời: skill và outcome
last=collections.Counter(); lastw=0; n=0; tot=collections.Counter()
for P in plays.values():
    if P['g']!='zero' or P.get('fin') or not P['q']: continue
    q=P['q'][max(P['q'])]; n+=1; last[q['skill']]+=1; lastw+= q['outcome']=='wrong'
    for qq in P['q'].values(): tot[qq['skill']]+=1
print('ván không finish có log câu:',n,' câu cuối là SAI:',pct(lastw,n),'(nền: sai ~',pct(sum(x['zero'][1] for x in S.values()),sum(x['zero'][0] for x in S.values())),')')
T=sum(tot.values())
print('Dạng câu đứng cuối (so với tỉ lệ xuất hiện chung):')
for k,c in last.most_common(8): print(' ',k,pct(c,n),'vs',pct(tot[k],T))
