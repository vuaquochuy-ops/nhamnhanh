import os,json,subprocess,time
from pathlib import Path
repo=Path(__file__).resolve().parents[2];out=repo.parent.parent/'outputs/font-size-probe-2026-11-06/qa';out.mkdir(exist_ok=True)
scripts=json.loads((repo/'server/package.json').read_text())['scripts']
names=['test:font-fit','test:fixed-font-guard','test:fixed-font-ui','test:font-tracking','test:game-rules','test:copy','test:i18n','test:i18n-ui','test:questions','test:group-throne','test:group-session','test:group-tracking-client','test:group-feedback-client','test:practice-tablet','test:analytics-consent','test:research','test:engagement','test:channel-tracking','test:tower','test:tower-tracking','test:mastery','test:mastery-tracking','test:native-ui-audit-fixes','test:keyboard-forms','test:app-1.0.1']
results=[]
for name in names:
 if name not in scripts: print('UNKNOWN '+name,flush=True);continue
 args=scripts[name].split();args=['node','--import','tsx']+args[1:] if args[0]=='tsx' else args
 started=time.time()
 try:
  r=subprocess.run(args,cwd=repo/'server',capture_output=True,text=True,timeout=180,env={**os.environ,'FONT_FIT_MEASURE_ROWS':'/tmp/nn-font-rows.json'})
  (out/(name.replace(':','-')+'.log')).write_text(r.stdout+r.stderr)
  results.append({'name':name,'exit':r.returncode,'seconds':round(time.time()-started,2)})
  print(('PASS ' if r.returncode==0 else 'FAIL ')+name,flush=True)
 except subprocess.TimeoutExpired:results.append({'name':name,'exit':'timeout'});print('TIMEOUT '+name,flush=True)
 (out/'checks.json').write_text(json.dumps(results,indent=2)+'\n')
