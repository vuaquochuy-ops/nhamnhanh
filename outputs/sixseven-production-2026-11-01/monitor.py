import subprocess,json,time,urllib.request,re,hashlib
from pathlib import Path
from datetime import datetime,timezone,timedelta
out=Path(__file__).parent
old=None
for attempt in range(60):
 now=datetime.now(timezone(timedelta(hours=7))).isoformat()
 try:
  status=json.loads(subprocess.check_output(['gh','api','repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/43f7cb7/status'],text=True))
  states=[{k:s.get(k) for k in ['context','state','description','target_url','updated_at']} for s in status.get('statuses',[])]
 except Exception as e: states=[{'error':str(type(e).__name__)}]
 try:
  h=json.load(urllib.request.urlopen('https://nham-nhanh-giai-doan-1-production.up.railway.app/health',timeout=15));db=h.get('database',{})
  health={'ok':h.get('ok'),'environment':h.get('environment'),'storageReady':h.get('storageReady'),'dbReady':db.get('ready'),'dbWritable':db.get('writable'),'backup':db.get('backup'),'error':db.get('error')}
 except Exception as e:health={'error':str(e)}
 try:
  html=urllib.request.urlopen('https://nham-nhanh.vercel.app/',timeout=15).read().decode();bundle=re.findall(r'<script[^>]+src="([^"]+)"',html)[0]
 except Exception as e:bundle=str(e)
 event={'atVN':now,'statuses':states,'health':health,'bundle':bundle}
 with (out/'rollout.ndjson').open('a') as f:f.write(json.dumps(event)+'\n')
 fingerprint=json.dumps({'states':states,'health':health,'bundle':bundle},sort_keys=True)
 if fingerprint!=old:print(json.dumps(event),flush=True);old=fingerprint
 success=any(s.get('context')=='Vercel' and s.get('state')=='success' for s in states) and any(s.get('context','').startswith('remarkable-quietude') and s.get('state')=='success' for s in states)
 if success and health.get('ok') and health.get('dbReady') and health.get('dbWritable') and health.get('backup',{}).get('lastSuccessAt',0)>1793468300000 and '9670bad' not in bundle:
  (out/'rollout-ready.json').write_text(json.dumps(event,indent=2)+'\n');print('READY',flush=True);break
 if any(s.get('state') in ['error','failure'] for s in states):print('DEPLOY_FAILURE',flush=True);break
 time.sleep(10)
