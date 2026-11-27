import subprocess,json,concurrent.futures
from pathlib import Path
out=Path(__file__).resolve().parent;repo=out.parents[1]/'work/versus-retire-b-20261027'
tests=['trainingproductiontest.ts','trainingconnectionclienttest.cjs','trainingconnectionnettest.cjs','traininglibrarycontextnettest.ts','traininglibrarylogicfixtest.ts','traininglibraryv2test.ts']
def run(name):
 command=['node']+(['--import','tsx'] if name.endswith('.ts') else [])+[name]
 p=subprocess.run(command,cwd=repo/'server',capture_output=True,text=True,timeout=240)
 (out/(name+'.log')).write_text(p.stdout+p.stderr);return {'test':name,'exit':p.returncode}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 rs=[]
 for result in pool.map(run,tests):rs.append(result);print(result,flush=True)
(out/'regressions.json').write_text(json.dumps(rs,indent=2))
if any(r['exit'] for r in rs):raise SystemExit(1)
