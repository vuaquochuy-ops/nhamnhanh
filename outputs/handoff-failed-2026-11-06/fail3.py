import sqlite3, json, sys, collections
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
byv=collections.defaultdict(list)
for v,o,d in db.execute("select visitor,occurred,data from research_events where type='escape_flow'"):
    d=json.loads(d); byv[v].append((o,d.get('action'),d.get('pageId')))
def own(es,t): return sum(1 for o,a,p in es if a in('handoff_created','handoff_failed') and t-600000<=o<t)
fo=collections.Counter(); co=collections.Counter()
for v,es in byv.items():
    for o,a,p in es:
        b=lambda n:'0' if n==0 else '1-2' if n<3 else '3-5' if n<6 else '6+'
        if a=='handoff_failed': fo[b(own(es,o))]+=1
        if a=='handoff_created': co[b(own(es,o))]+=1
for k in ['0','1-2','3-5','6+']:
    f,c=fo[k],co[k]; print(k,'prior attempts/10min: fail',f,'create',c,'fail rate',round(f/(f+c),2) if f+c else None)
# Outcome: failed visitors -> eventually redeemed?
red=set(r[0] for r in db.execute("select source_visitor from escape_redemptions"))
fv=[v for v,es in byv.items() if any(a=='handoff_failed' for o,a,p in es)]
cv=[v for v,es in byv.items() if any(a=='handoff_created' for o,a,p in es)]
nf=[v for v in cv if v not in set(fv)]
print('failed visitors redeemed (source side):',sum(v in red for v in fv),'/',len(fv))
print('created & never failed redeemed:',sum(v in red for v in nf),'/',len(nf))
# rounds (result screens) per visitor: attempts count
att=[sum(1 for o,a,p in es if a in('handoff_created','handoff_failed')) for v,es in byv.items()]
att=[x for x in att if x]; att.sort(); print('attempts per visitor p50/p90/max',att[len(att)//2],att[int(.9*len(att))],att[-1])
