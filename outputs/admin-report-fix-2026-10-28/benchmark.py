"""Wait for parity, then compare isolated workers with alternating order."""
import json,time,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'outputs/admin-report-fix-2026-10-28';private=root/'work/private/admin-report-fix-20261028';repo=root/'work/admin-report-performance-20261028';base=root/'work/practice-history-query-fix-20261027';node='/private/tmp/node-v22.23.4-darwin-arm64/bin/node'
deadline=time.monotonic()+600
while not (out/'parity-real.json').exists():
 if time.monotonic()>deadline:raise RuntimeError('Parity did not finish')
 time.sleep(2)
assert json.loads((out/'parity-real.json').read_text())['pass']
cases=json.loads((private/'real-cases.json').read_text());one=private/'benchmark-case.json';one.write_text(json.dumps([cases[0]]))
rows=[]
for n,order in enumerate([['before','after'],['after','before'],['before','after']]):
 for side in order:
  source=base if side=='before' else repo
  args=[node,'--max-old-space-size=2048','--expose-gc','--import',str(source/'server/node_modules/tsx/dist/loader.mjs'),str(repo/'scripts/compare-admin-reports.mjs'),'--worker','--source',str(source),'--database',str(private/'indexed.sqlite'),'--cases',str(one)]
  p=subprocess.run(args,text=True,capture_output=True,timeout=180)
  if p.returncode:raise RuntimeError('Benchmark worker failed')
  values=[json.loads(line)for line in p.stdout.splitlines()];assert len(values)==1
  result={**values[0],'side':side,'round':n+1};rows.append(result);print(json.dumps({'side':side,'round':n+1,'ms':result['ms'],'bytes':result['bytes']}),flush=True)
assert len({r['sha256']for r in rows})==1
from statistics import median
summary={'node':'22.23.4','beforeMedianMs':median([r['ms']for r in rows if r['side']=='before']),'afterMedianMs':median([r['ms']for r in rows if r['side']=='after']),'allOutputsEqual':True,'rows':rows,'limits':'local macOS; no regression suite running in parallel; not production container latency'}
summary['improvementPercent']=round((1-summary['afterMedianMs']/summary['beforeMedianMs'])*100,1)
(out/'benchmark.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps({k:v for k,v in summary.items()if k!='rows'}),flush=True)
