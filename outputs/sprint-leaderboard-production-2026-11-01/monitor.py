import subprocess,json,time,urllib.request,re,hashlib
from pathlib import Path
from datetime import datetime,timezone,timedelta
out=Path(__file__).parent
last=None
for attempt in range(60):
 event={'atVN':datetime.now(timezone(timedelta(hours=7))).isoformat()}
 try:
  s=json.loads(subprocess.check_output(['gh','api','repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/fa013a9/status'],text=True))
  event['statuses']=[{k:x.get(k) for k in ['context','state','target_url','updated_at']} for x in s.get('statuses',[])]
 except Exception as e:event['statusError']=str(e)
 try:
  h=json.load(urllib.request.urlopen('https://nham-nhanh-giai-doan-1-production.up.railway.app/health',timeout=12));d=h.get('database',{})
  event['health']={'ok':h.get('ok'),'environment':h.get('environment'),'storageReady':h.get('storageReady'),'ready':d.get('ready'),'writable':d.get('writable'),'error':d.get('error'),'backup':d.get('backup')}
 except Exception as e:event['health']={'error':str(e)}
 try:
  html=urllib.request.urlopen('https://nham-nhanh.vercel.app/',timeout=12).read().decode();event['bundle']=re.findall(r'<script[^>]+src="([^"]+)"',html)[0]
  b=urllib.request.urlopen('https://nham-nhanh.vercel.app'+event['bundle'],timeout=15).read();event['web']={'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'appVersion':b'2026-11-01-sprint-leaderboard-v1' in b}
 except Exception as e:event['webError']=str(e)
 with (out/'rollout.ndjson').open('a') as f:f.write(json.dumps(event)+'\n')
 fingerprint=json.dumps({k:v for k,v in event.items() if k!='atVN'},sort_keys=True)
 if fingerprint!=last:print(json.dumps(event),flush=True);last=fingerprint
 ss=event.get('statuses',[]);h=event['health']
 ready=any(x.get('context')=='Vercel' and x.get('state')=='success' for x in ss) and any(x.get('context','').startswith('remarkable-quietude') and x.get('state')=='success' for x in ss)
 if ready and h.get('ok') and h.get('ready') and h.get('writable') and event.get('web',{}).get('appVersion'):
  (out/'rollout-ready.json').write_text(json.dumps(event,indent=2)+'\n');print('READY',flush=True);break
 if any(x.get('state') in ['error','failure'] for x in ss):print('DEPLOY_FAILURE',flush=True);break
 time.sleep(10)
