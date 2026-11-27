import subprocess,json,time,urllib.request,re,hashlib
from pathlib import Path
from datetime import datetime,timezone,timedelta
out=Path(__file__).parent;base='https://nham-practice-web-staging.up.railway.app';last=None
for _ in range(50):
 event={'atVN':datetime.now(timezone(timedelta(hours=7))).isoformat()}
 try:
  data=json.loads(subprocess.check_output(['gh','api','repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/1cf7665/status'],text=True));event['statuses']=[{k:s.get(k) for k in ['context','state','target_url','updated_at']} for s in data.get('statuses',[])]
  h=json.load(urllib.request.urlopen(base+'/health',timeout=10));d=h.get('database',{});event['health']={k:h.get(k) for k in ['ok','environment','storageReady']};event['health'].update(ready=d.get('ready'),writable=d.get('writable'),error=d.get('error'))
  html=urllib.request.urlopen(base,timeout=10).read().decode();event['bundle']=re.findall(r'<script[^>]+src="([^"]+)"',html)[0]
  ready=any(s['state']=='success' and s['context'].startswith('nham-practice-staging') for s in event['statuses']) and h.get('ok') and d.get('ready') and h.get('environment')=='staging'
  if ready:
   asset=urllib.request.urlopen(base+event['bundle'],timeout=20).read();event['bytes']=len(asset);event['sha256']=hashlib.sha256(asset).hexdigest();event['newLabel']=b'2026-11-01-sprint-leaderboard-v1' in asset
   if event['newLabel']:(out/'release-verification.json').write_text(json.dumps(event,indent=2)+'\n');print('READY '+json.dumps(event),flush=True);break
 except Exception as e:event['error']=str(e)
 with (out/'rollout.ndjson').open('a') as f:f.write(json.dumps(event)+'\n')
 fingerprint=json.dumps(event.get('statuses'))+str(event.get('health'))+str(event.get('bundle'))+str(event.get('error'))
 if fingerprint!=last:print(json.dumps(event),flush=True);last=fingerprint
 time.sleep(10)
