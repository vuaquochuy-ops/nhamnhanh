import urllib.request,time,json,datetime,hashlib,sys
from pathlib import Path
label=sys.argv[1];stage=label=='staging';root=Path(__file__).resolve().parent
base='https://nham-practice-web-staging.up.railway.app' if stage else 'https://nham-nhanh-giai-doan-1-production.up.railway.app'
html=(root/'qa/expected-admin.html').read_text()
if stage:html=html.replace("'https://nham-nhanh.vercel.app/r/'","location.origin+'/r/'")
expected=hashlib.sha256(html.encode()).hexdigest()
started=time.time();ready_at=None;last=None;good=0
for i in range(80):
 row={'atVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='seconds')}
 try:
  with urllib.request.urlopen(base+'/health',timeout=15) as r:h=json.load(r)
  d=h['database'];reports=d.get('reports')or{}
  row.update(ok=h.get('ok'),environment=h.get('environment'),ready=d.get('ready'),writable=d.get('writable'),error=d.get('error'),heapBytes=d.get('heapBytes'),rssBytes=d.get('rssBytes'),containerMemory=d.get('containerMemory'),reports=reports,backup=d.get('backup'))
  if h.get('ok') and h.get('environment')==label and d.get('ready') and d.get('writable') and d.get('error') is None and 'rssBytes' in d:
   with urllib.request.urlopen(base+'/admin',timeout=15) as r:row['adminExact']=hashlib.sha256(r.read()).hexdigest()==expected
   if not stage:
    with urllib.request.urlopen('https://nham-nhanh.vercel.app/admin',timeout=15) as r:row['vercelAdminExact']=hashlib.sha256(r.read()).hexdigest()==expected
   good+=1
   if row['adminExact'] and (stage or row.get('vercelAdminExact')) and not reports.get('active') and reports.get('cachedSnapshots',0)>0 and reports.get('lastFailureAt') is None:
    if ready_at is None:ready_at=time.time()
    if time.time()-ready_at>=30:
     row['verified']=True
     (root/('qa/'+label+'-verified.json')).write_text(json.dumps(row,ensure_ascii=False,indent=2)+'\n')
  else:ready_at=None
 except Exception as e:row['requestError']=str(e)
 with (root/('qa/'+label+'-health.jsonl')).open('a') as f:f.write(json.dumps(row,ensure_ascii=False)+'\n')
 state=(row.get('requestError'),row.get('adminExact'),row.get('ready'),row.get('reports',{}).get('active'),row.get('reports',{}).get('lastCompletedAt'))
 if state!=last or row.get('verified'):print(json.dumps(row,ensure_ascii=False),flush=True);last=state
 if row.get('verified'):break
 time.sleep(10)
else:raise SystemExit('Health/admin/report verification deadline')
