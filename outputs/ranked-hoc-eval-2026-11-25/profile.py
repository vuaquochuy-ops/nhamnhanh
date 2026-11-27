"""Per-visitor profile (scratch only, not committed): native flag, first_input, play days. Read-only."""
import json, re, sqlite3, sys
from pathlib import Path
ROOT = Path.cwd()
c = sqlite3.connect("file:work/analytics/latest.sqlite?mode=ro", uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cutoff=m['snapshotAt']
bad = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
bad |= set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bad_vis=set(bad); V={}
day=lambda t:(t+7*3600000)//86400000
q="""select visitor,user_id,type,occurred,
case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish') then json_extract(data,'$.browser') end
from research_events where received<=? and occurred<=?
and type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish') or user_id is not null"""
for v,u,t,o,b in c.execute(q,(cutoff,cutoff)):
    if not v: continue
    if u in bad: bad_vis.add(v)
    z=V.setdefault(v,{'n':False,'f':None,'d':set(),'h':set(),'a':set()})
    if u: z['a'].add(u)
    if b=='native': z['n']=True
    if t=='first_input':
        z['f']=min(z['f'] or o,o); z['d'].add(day(o))
    if t=='hoc_hanh_start': z['d'].add(day(o)); z['h'].add(day(o))
out={v:{'n':z['n'],'f':z['f'],'d':sorted(z['d']),'h':sorted(z['h'])} for v,z in V.items() if v not in bad_vis}
json.dump({'cutoff':cutoff,'excluded':len(bad_vis&set(V)),'V':out},open(sys.argv[1],'w'))
print(len(out),len(bad_vis&set(V)))
