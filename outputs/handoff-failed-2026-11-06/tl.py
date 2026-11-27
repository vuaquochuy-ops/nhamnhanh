import sqlite3, json, sys, collections
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
fv=[r[0] for r in db.execute("select distinct visitor from research_events where type='escape_flow' and json_extract(data,'$.action')='handoff_failed'")]
fv=fv[:int(sys.argv[2])] if len(sys.argv)>2 else fv
for v in fv[:6]:
    print('=== visitor',v[:6])
    rows=db.execute("select occurred,received,type,mode,data from research_events where visitor=? order by occurred",(v,)).fetchall()
    t0=None
    for o,rc,t,m,d in rows:
        d=json.loads(d); 
        if t0 is None:t0=o
        print(f"{(o-t0)/1000:9.1f}s rcvlag={(rc-o)/1000:6.1f} {t:16} {m or '':6} {d.get('screen') or '':8} {d.get('action') or d.get('status') or ''} page={str(d.get('pageId'))[:4]} st={d.get('saveStatus') or ''}")
