import sqlite3, json, collections, datetime as dt
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
db = sqlite3.connect('file:zero.sqlite?mode=ro', uri=True)
V = collections.defaultdict(list); G={}
for g,v,u,s,p,t,m,o,rc,ver,src,dev,data in db.execute("select * from ev order by visitor,occurred"):
    V[v].append(dict(t=t,m=m,o=o,p=p,d=json.loads(data) if data else {})); G[v]=g
pct=lambda a,n: f"{100*a/n:.1f}%"
# Sprint zero cohort: take LAST play of day1; take last progress event (quit/page_exit exact; else heartbeat approx)
exact=[];approx=[];tot=0
for v,ev in V.items():
    if G[v]!='zero': continue
    d0=day([e for e in ev if e['t']=='first_input'][0]['o'])
    e1=[e for e in ev if day(e['o'])==d0 and e['p'] and e['m']=='sprint']
    if not e1: continue
    tot+=1
    lastp=e1[-1]['p']; es=[e for e in e1 if e['p']==lastp and e['t'] in('start','heartbeat','quit','page_exit','combo_reach')]
    ex=[e for e in es if e['t'] in('quit','page_exit')]
    if not es: continue
    row=(ex[-1] if ex else es[-1])
    (exact if ex else approx).append((row['d'].get('correct') or 0,row['d'].get('wrong') or 0,(row['d'].get('activeMs') or 0)/1000,row['t']))
print('sprint zero visitors',tot,'exact-exit',len(exact),'approx(heartbeat only)',len(approx))
def hist(rows,name):
    b=collections.Counter()
    for c,w,a,t in rows: b['0' if c==0 else '1-4' if c<5 else '5-9' if c<10 else '10-14' if c<15 else '15-17' if c<18 else '18-19']+=1
    print(name,{k:pct(b[k],len(rows)) for k in ['0','1-4','5-9','10-14','15-17','18-19']})
    print('  active s median',sorted(r[2] for r in rows)[len(rows)//2],' sai trung vị',sorted(r[1] for r in rows)[len(rows)//2])
hist(exact,'rời có quit/page_exit (tiến độ chính xác)'); hist(approx,'chỉ heartbeat (tiến độ ≥ số này)')
q=[r for r in exact if r[3]=='quit']; p=[r for r in exact if r[3]=='page_exit']
hist(q,'  bấm quit'); hist(p,'  đóng/rời trang')
# pace: finishers (ctrl) sec per correct; zero: sec per correct at exit
fin=[(e['d']['activeMs']/1000/max(e['d'].get('correct') or 1,1),e['d'].get('wrong') or 0) for v in V if G[v]=='ctrl' for e in V[v] if e['t']=='finish' and e['m']=='sprint' and e['d'].get('activeMs')]
fin.sort(); print('ctrl finishers giây/câu đúng trung vị',round(fin[len(fin)//2][0],2),' sai trung vị',sorted(f[1] for f in fin)[len(fin)//2])
zz=sorted(r[2]/max(r[0],1) for r in exact if r[0]>=3); print('zero giây/câu đúng (≥3 câu) trung vị',round(zz[len(zz)//2],2))
zw=[r[1]/max(r[0]+r[1],1) for r in exact if r[0]+r[1]>=5]; fw=[ (e['d'].get('wrong') or 0)/max((e['d'].get('correct') or 0)+(e['d'].get('wrong') or 0),1) for v in V if G[v]=='ctrl' for e in V[v] if e['t']=='finish' and e['m']=='sprint']
print('tỉ lệ sai: zero',round(sum(zw)/len(zw),3),' ctrl',round(sum(fw)/len(fw),3))
