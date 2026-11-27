import sqlite3, json, sys, collections, bisect
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
T0=1793600000000
fin=sorted(r[0] for r in db.execute("select occurred from research_events where type='finish' and occurred>?",(T0,)))
att=[(o,json.loads(d)['action']) for o,d in db.execute("select occurred,data from research_events where type='escape_flow' and json_extract(data,'$.screen')='result' and json_extract(data,'$.action') in('handoff_created','handoff_failed')")]
def load(t): return bisect.bisect_right(fin,t+60000)-bisect.bisect_left(fin,t-60000)
b=collections.defaultdict(lambda:[0,0])
for o,a in att:
    l=load(o); k='<10' if l<10 else '10-29' if l<30 else '30-59' if l<60 else '60-119' if l<120 else '120+'
    b[k][a=='handoff_failed']+=1
for k in ['<10','10-29','30-59','60-119','120+']:
    c,f=b[k]; print('ván kết thúc toàn hệ thống ±60s',k,': tạo',c,'lỗi',f,'tỷ lệ lỗi',round(f/(c+f),2) if c+f else '-')
