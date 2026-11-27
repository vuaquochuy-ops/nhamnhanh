import sqlite3, json, sys, collections, bisect
from pathlib import Path
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
ev=[]
for v,o,d in db.execute("select visitor,occurred,data from research_events where type='escape_flow'"):
    d=json.loads(d); ev.append((v,o,d.get('action'),d.get('pageId'),d.get('screen'),d.get('app'),d.get('inApp'),d.get('escapeMethod')))
fails=[e for e in ev if e[2]=='handoff_failed']; cr=sorted(e[1] for e in ev if e[2]=='handoff_created')
# 1) after a failure, does the same page create successfully later, how soon?
bypage=collections.defaultdict(list)
for e in ev: bypage[(e[0],e[3])].append(e)
later=[]
for f in fails:
    nxt=[e[1] for e in bypage[(f[0],f[3])] if e[2]=='handoff_created' and e[1]>f[1]]
    later.append((min(nxt)-f[1])/1000 if nxt else None)
ok=[x for x in later if x is not None]; ok.sort()
print('failures followed by success same page:',len(ok),'/',len(later),' p50 sec',ok[len(ok)//2] if ok else None)
# 2) time clustering: other-visitor failures vs creates within +-60s
def near(ts,t,w=60000): return bisect.bisect_right(ts,t+w)-bisect.bisect_left(ts,t-w)
ft=sorted(f[1] for f in fails)
r=[ (near(ft,f[1])-1, near(cr,f[1])) for f in fails]
print('avg other fails within 60s:',sum(a for a,b in r)/len(r),' avg creates within 60s:',sum(b for a,b in r)/len(r))
# baseline: around creates
r2=[(near(ft,t),near(cr,t)-1) for t in cr]
print('around creates -> fails:',sum(a for a,b in r2)/len(r2),' creates:',sum(b for a,b in r2)/len(r2))
# 3) app version and screen x meth
print(collections.Counter((f[5],f[4],f[7]) for f in fails).most_common(10))
print('created by app:',collections.Counter(e[5] for e in ev if e[2]=='handoff_created').most_common(6))
# 4) menu-screen failures: preceded by auto_attempt? platform
for f in fails[:0]: pass
mf=[f for f in fails if f[4]=='menu']
print('menu fails inApp:',collections.Counter(f[6] for f in mf).most_common())
