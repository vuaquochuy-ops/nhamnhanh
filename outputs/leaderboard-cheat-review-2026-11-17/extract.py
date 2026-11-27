"""Local-only review subset; reads source SQLite mode=ro. No production writes."""
import json,sqlite3,pathlib,collections,re,time
ROOT=pathlib.Path(__file__).resolve().parents[2]
PRIVATE=ROOT/'work/analytics/cheat-review-20261117'
c=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True);c.row_factory=sqlite3.Row
boards={f.stem.replace('-board',''):json.loads(f.read_text()) for f in PRIVATE.glob('*-board.json')}
people={r['id']:r for d in boards.values() for r in d.get('rows',[])}
ids=set(people);ph=','.join('?'*len(ids));users=sorted(ids)
visitors={r[0] for r in c.execute(f'select distinct visitor from events where user_id in ({ph})',users)}
visitors|={r[0] for r in c.execute(f'select distinct visitor from versus_study_devices where owner in ({ph})',['u:'+u for u in users])}
visitors.discard(None);visitors.discard('');vp=','.join('?'*len(visitors))
print('top IDs',len(ids),'known visitors',len(visitors),flush=True)
qc=collections.Counter();n=0
with (PRIVATE/'events.jsonl').open('w') as out:
 for r in c.execute(f'select * from research_events where user_id in ({ph}) or visitor in ({vp})',users+sorted(visitors)):
  d=dict(r);out.write(json.dumps(d,ensure_ascii=False)+'\n');qc[d['type']]+=1;n+=1
print('research rows',n,'types',qc,flush=True)
for table,key,vals in [('runs','user_id',users),('rating_history','user_id',users),('ratings','user_id',users),('sprint_mastery_attempts','owner',['u:'+u for u in users]),('tower_receipts','user_id',users)]:
 rows=[dict(r) for r in c.execute(f'select * from {table} where {key} in ({ph})',vals)]
 (PRIVATE/(table+'.json')).write_text(json.dumps(rows,ensure_ascii=False));print(table,len(rows),flush=True)
(PRIVATE/'people.json').write_text(json.dumps(people,ensure_ascii=False))
(PRIVATE/'manifest.json').write_text(c.execute('select json from analytics_manifest').fetchone()[0])
(PRIVATE/'flags.json').write_text(json.dumps([dict(r) for r in c.execute('select * from research_flags')],ensure_ascii=False))
