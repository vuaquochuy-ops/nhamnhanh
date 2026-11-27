"""Independent SQL cohort and retention check; output only aggregates."""
import sqlite3,json,sys
from pathlib import Path
c=sqlite3.connect(Path(sys.argv[1]).resolve().as_uri()+'?mode=ro',uri=True)
x=json.loads(Path(sys.argv[2]).read_text());now=json.loads(c.execute('select json from analytics_manifest').fetchone()[0])['snapshotAt']
start=1791997200000  # 2026-10-15 00:00 VN
c.executescript('''
CREATE TEMP TABLE firstseen AS SELECT visitor,min(t) t FROM (
 SELECT visitor,min(occurred) t FROM research_events GROUP BY visitor UNION ALL
 SELECT visitor,min(created) t FROM events GROUP BY visitor) GROUP BY visitor;
CREATE TEMP TABLE inputs AS SELECT e.visitor,e.play,e.mode,min(e.occurred) t
 FROM research_events e WHERE e.type='first_input' AND EXISTS(
 SELECT 1 FROM research_events s WHERE s.visitor=e.visitor AND s.play=e.play
 AND s.type='start' AND s.mode=e.mode AND s.occurred<=e.occurred)
 GROUP BY e.visitor,e.play;
CREATE TEMP TABLE firstinput AS SELECT visitor,mode,t FROM (
 SELECT *,row_number() OVER(PARTITION BY visitor ORDER BY t,play) rn FROM inputs) WHERE rn=1;
''')
assert not c.execute('select count(*) from research_flags').fetchone()[0], 'Extend independent flag filtering if flags present'
modes=dict(c.execute('select f.mode,count(*) from firstinput f join firstseen s using(visitor) where s.t>=? and f.t<=s.t+86400000 group by f.mode',(start,)))
assert modes==x['newDeviceCohort']['firstInputMode'],(modes,x['newDeviceCohort']['firstInputMode'])
ret=c.execute('''select count(*),sum(exists(select 1 from inputs i where i.visitor=f.visitor
 and date(i.t/1000,'unixepoch','+7 hours')=date(f.t/1000,'unixepoch','+7 hours','+1 day')))
 from firstinput f join firstseen s using(visitor) where s.t>=? and f.t<=s.t+86400000 and f.mode='versus'
 and (cast(strftime('%s',date(f.t/1000,'unixepoch','+7 hours')||'T00:00:00+07:00') as integer)*1000)+2*86400000<=?''',(start,now)).fetchone()
assert ret==(x['newDeviceCohort']['versusFirst']['D1']['eligible'],x['newDeviceCohort']['versusFirst']['D1']['returned']),ret
assert sum(x['invitationProxy']['classifications'].values())==x['newDeviceCohort']['versusFirstConservative']['devices']
assert x['sourceEvidence']['candidateTaggedLink']+x['sourceEvidence']['candidateUnattributed']==x['invitationProxy']['candidates']['devices']
print(json.dumps({'result':'PASS','independentSQLFirstInputModes':modes,'independentSQLVersusFirstD1':{'eligible':ret[0],'returned':ret[1]},'proxyPartition':'PASS','sourcePartition':'PASS'},ensure_ascii=False,indent=2))
