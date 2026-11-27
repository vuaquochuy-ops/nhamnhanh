import datetime,hashlib,json,re,subprocess,urllib.request,urllib.parse
from pathlib import Path
hub=Path(__file__).resolve().parents[2]
checkout=hub/'work/practice-library-tracking-20261027'
commit='51577a9f8e63a398897bca8f6e73b3e34ebeaa9a'
p=next((checkout/'dist/_expo/static/js/web').glob('*.js'))
expected=hashlib.sha256(p.read_bytes()).hexdigest()
status=json.loads(subprocess.check_output(['gh','api',f'repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/{commit}/status'],text=True))
result={'at_vn':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'commit':commit,'state':status['state'],'statuses':[{k:x.get(k) for k in ['context','state','target_url','updated_at']} for x in status['statuses']],'expected_bundle':p.name,'expected_sha256':expected}
try:
 admin_expected='6a7398ad7d3ec135f8f555360ea5285450e0f1abd647cfab8cfae36152a5fe23'
 result['admin']=[]
 for host in ['https://nham-nhanh-giai-doan-1-production.up.railway.app','https://nham-nhanh.vercel.app']:
  body=urllib.request.urlopen(host+'/admin',timeout=20).read()
  digest=hashlib.sha256(body).hexdigest()
  result['admin'].append({'url':host+'/admin','sha256':digest,'exact_match':digest==admin_expected,'library_report_present':'Thư viện luyện mới'.encode() in body})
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
result['pass']=all(x['exact_match'] for x in result.get('admin',[])) and len(result.get('admin',[]))==2 and result.get('database',{}).get('ready',False) and result.get('database',{}).get('writable',False) and result['state']=='success' and result.get('web',{}).get('exact_match',False) and result.get('health',{}).get('ok',False)
(hub/'outputs/practice-library-tracking-2026-10-27/live-verify.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
