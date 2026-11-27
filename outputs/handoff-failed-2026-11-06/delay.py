import sqlite3, json, sys, collections
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
vs=[r[0] for r in db.execute("select distinct visitor from research_events where type='escape_flow' and json_extract(data,'$.action') in ('handoff_failed','handoff_created') and json_extract(data,'$.screen')='result'")]
D={'handoff_created':[], 'handoff_failed':[]}; lagnear=[]
for v in vs:
    rv=None
    for o,rc,t,d in db.execute("select occurred,received,type,data from research_events where visitor=? and occurred>1793600000000 order by occurred",(v,)):
        d=json.loads(d)
        if t=='result_view': rv=o
        if t=='escape_flow' and d.get('action') in D and d.get('screen')=='result' and rv and o-rv<60000:
            D[d['action']].append((o-rv)/1000); rv=None if d['action']=='handoff_created' else rv
for k,xs in D.items():
    xs.sort(); n=len(xs)
    print(k,'n',n,'p10 %.1f p25 %.1f p50 %.1f p75 %.1f p90 %.1f'%tuple(xs[int(q*(n-1))] for q in(.1,.25,.5,.75,.9)))
    h=collections.Counter(min(int(x),15) for x in xs); print('   per-second histogram',sorted(h.items()))
