import sqlite3,sys,collections,pickle,datetime as dt,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
# A. PB decay within same owner+tier (sprint mastery v3, finished)
rows=db.execute("select owner,tier,duration,passed,issued from sprint_mastery_attempts where version='sprint-mastery-v3' and status='finished' and duration>0 order by owner,tier,issued").fetchall()
grp=collections.defaultdict(list)
for o,t,d,p,i in rows: grp[(o,t)].append((d,p))
print('A. Sprint PB rate within same tier, by attempt # in that tier (owner-level, v3)')
for tier in (1,2,3,4,5):
    out=[]
    for lo,hi in [(2,5),(6,15),(16,40),(41,9999)]:
        a=b=0
        for (o,t),xs in grp.items():
            if t!=tier: continue
            best=None
            for k,(d,p) in enumerate(xs,1):
                if best is not None and lo<=k<=hi: a+=1; b+= d<best
                best=d if best is None else min(best,d)
        out.append(f'#{lo}-{hi} {100*b/max(1,a):.0f}% (n{a})')
    print(f'  tier{tier}: '+' | '.join(out))
# B. attempts needed & pass rate per tier; time-to-pass distribution
print('\nB. Per tier: owners attempting, % ever passed (2 of 3 rule -> promoted), median attempts before promotion')
for tier in (1,2,3,4,5):
    ow=[xs for (o,t),xs in grp.items() if t==tier]
    pr=db.execute("select count(distinct owner) from sprint_mastery_attempts where version='sprint-mastery-v3' and tier=? and promoted_to>tier",(tier,)).fetchone()[0] if tier<5 else db.execute("select count(*) from sprint_mastery_completions where version='sprint-mastery-v3'").fetchone()[0]
    att=[len(xs) for xs in ow]
    best=[min(d for d,p in xs)/1000 for xs in ow]
    print(f'  tier{tier}: owners {len(ow)} promoted {pr} ({100*pr/max(1,len(ow)):.0f}%) | attempts med {st.median(att)} | best time med {st.median(best):.1f}s')
