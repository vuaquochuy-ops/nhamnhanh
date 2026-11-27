import sqlite3, json, sys, collections
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
# pages on result screen with created vs failed
pages={}
for v,d in db.execute("select visitor,data from research_events where type='escape_flow' and json_extract(data,'$.screen')='result' and json_extract(data,'$.action') in('handoff_created','handoff_failed')"):
    d=json.loads(d); k=(v,d.get('pageId')); pages.setdefault(k,set()).add(d['action'])
def pct(xs):
    xs=sorted(xs); n=len(xs); return 'n=%d p50=%.1f p75=%.1f p90=%.1f'%(n,xs[n//2],xs[int(.75*(n-1))],xs[int(.9*(n-1))]) if xs else '-'
L=collections.defaultdict(list)
vis={v for v,p in pages}
for v in vis:
    for o,rc,t,d in db.execute("select occurred,received,type,data from research_events where visitor=? and type in('result_view','heartbeat','finish') and occurred>1793600000000",(v,)):
        p=json.loads(d).get('pageId'); a=pages.get((v,p))
        grp='fail-only' if a=={'handoff_failed'} else 'ok-only' if a=={'handoff_created'} else 'mixed' if a else 'none'
        L[(t,grp)].append((rc-o)/1000)
for k in sorted(L): print(k,pct(L[k]))
