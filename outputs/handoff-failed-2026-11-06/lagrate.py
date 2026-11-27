import sqlite3, json, sys, collections
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
vs=[r[0] for r in db.execute("select distinct visitor from research_events where type='escape_flow' and json_extract(data,'$.screen')='result' and json_extract(data,'$.action') in('handoff_failed','handoff_created')")]
B=collections.defaultdict(lambda:[0,0]); ex=[]
def bk(l): return '<0.5s' if l<.5 else '0.5-1s' if l<1 else '1-1.5s' if l<1.5 else '1.5-2.5s' if l<2.5 else '2.5-5s' if l<5 else '>=5s'
for v in vs:
    rows=db.execute("select occurred,received,type,data from research_events where visitor=? and occurred>1793600000000 order by occurred",(v,)).fetchall()
    for i,(o,rc,t,d) in enumerate(rows):
        if t!='result_view':continue
        lag=(rc-o)/1000
        for o2,rc2,t2,d2 in rows[i+1:]:
            if o2-o>10000:break
            a=json.loads(d2).get('action') if t2=='escape_flow' else None
            if a in('handoff_created','handoff_failed'):
                B[bk(lag)][a=='handoff_failed']+=1
                ex.append((v[:6],a,(o2-o)/1000,lag,(rc2-o2)/1000)); break
for k in ['<0.5s','0.5-1s','1-1.5s','1.5-2.5s','2.5-5s','>=5s']:
    c,f=B[k]; print(f'độ trễ gửi sự kiện result_view {k:9}: tạo {c:4} lỗi {f:4} tỷ lệ lỗi {f/(c+f):.0%}' if c+f else k)
json.dump(ex,open(sys.argv[2],'w'))
