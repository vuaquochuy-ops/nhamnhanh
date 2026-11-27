import os,subprocess,pathlib,time,json,datetime
out=pathlib.Path(__file__).resolve().parent
env={**os.environ,'QA_SITE':'https://nhamnhanh.com'}
results=[]
for name in ['messenger-qa','refinements-qa','recovery-qa','rooms-live']:
 print('START '+name,flush=True)
 start=time.time()
 with (out/(name+'.log')).open('w') as log:
  r=subprocess.run(['node','--import','tsx',str(out/(name+'.cjs'))],cwd=out.parent.parent/'work/versus-production-20261114/server',env=env,stdout=log,stderr=subprocess.STDOUT,timeout=360)
 print((out/(name+'.log')).read_text(),flush=True)
 results.append({'name':name,'exit':r.returncode,'seconds':round(time.time()-start,1),'completedAt':datetime.datetime.now().astimezone().isoformat()})
 (out/'browser-summary.json').write_text(json.dumps(results,indent=2)+'\n')
 if r.returncode:raise SystemExit(r.returncode)
