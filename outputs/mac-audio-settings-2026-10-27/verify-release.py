import datetime,hashlib,json,re,subprocess,urllib.request,urllib.parse
from pathlib import Path
hub=Path(__file__).resolve().parents[2]
checkout=hub/'work/mac-audio-settings-20261027'
commit='0d22fd988e424eff715362106fb575552ef8a0f1'
p=next((checkout/'dist/_expo/static/js/web').glob('*.js'))
expected=hashlib.sha256(p.read_bytes()).hexdigest()
status=json.loads(subprocess.check_output(['gh','api',f'repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/{commit}/status'],text=True))
result={'at_vn':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'commit':commit,'state':status['state'],'statuses':[{k:x.get(k) for k in ['context','state','target_url','updated_at']} for x in status['statuses']],'expected_bundle':p.name,'expected_sha256':expected}
try:
 origin='https://nham-nhanh.vercel.app'
 html=urllib.request.urlopen(origin,timeout=20).read().decode()
 scripts=re.findall(r'<script[^>]+src="([^"]+)"',html)
 jsurl=urllib.parse.urljoin(origin,next(x for x in scripts if '/web/' in x))
 live=urllib.request.urlopen(jsurl,timeout=20).read()
 digest=hashlib.sha256(live).hexdigest()
 result['web']={'url':jsurl,'sha256':digest,'exact_match':digest==expected,'bytes':len(live)}
 j=json.load(urllib.request.urlopen('https://nham-nhanh-giai-doan-1-production.up.railway.app/health',timeout=20))
 result['health']={k:j.get(k) for k in ['ok','environment','storageReady','versusRules','versusExperiment']}
 result['database']={k:j.get('database',{}).get(k) for k in ['ready','writable','error']}
except Exception as e:result['error']=str(e)
result['pass']=result['state']=='success' and result.get('web',{}).get('exact_match',False) and result.get('health',{}).get('ok',False)
(hub/'outputs/mac-audio-settings-2026-10-27/live-verify.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
