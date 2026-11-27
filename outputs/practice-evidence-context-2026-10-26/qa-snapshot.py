import json, sqlite3, sys
from pathlib import Path
root=Path(__file__).resolve().parent
dir=Path((root/'qa-dir.txt').read_text().strip())
assert str(dir).startswith('/tmp/nham-context-ui.')
with sqlite3.connect(dir/'staging.sqlite') as db:
 rows=db.execute('SELECT state FROM training_owners').fetchall()
 assert len(rows)==1
 state=json.loads(rows[0][0]); run=state['libraryV2']['sessions']['P2-75']; ctx=run.get('context')
 data={'label':sys.argv[1], 'phase':run['state']['phase'],'view':run['state']['view'],'guided':bool(ctx),'target':ctx.get('target',{}).get('courseId') if ctx else None,'mode':ctx.get('mode') if ctx else None,'contextId':ctx.get('id') if ctx else None,'assessmentBound':bool(ctx and run.get('examGoalId')==ctx.get('id')),'nextStartFree':run.get('nextStartFree',False)}
 out=root/'browser-context.json'; history=json.loads(out.read_text()) if out.exists() else []
 if history and data['guided']:
  assert data['contextId']==history[0]['contextId'], 'Context identity changed unexpectedly'
 history.append(data);out.write_text(json.dumps(history,ensure_ascii=False,indent=2)+'\n'); print(json.dumps(data,ensure_ascii=False))
