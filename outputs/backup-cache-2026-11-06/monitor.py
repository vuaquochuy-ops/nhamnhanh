from pathlib import Path
import urllib.request,time,datetime,json,sys
label=sys.argv[1];root=Path(__file__).resolve().parent;stage=label=='staging'
base='https://nham-practice-web-staging.up.railway.app' if stage else 'https://nham-nhanh-giai-doan-1-production.up.railway.app'
start=time.time();good_since=None;last=None
for n in range(90):
 row={'atVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='seconds')}
 try:
  with urllib.request.urlopen(base+'/health',timeout=15) as r:h=json.load(r)
  d=h.get('database') or {};backup=d.get('backup') or {};advice=backup.get('cacheAdvice') or {}
  row.update(ok=h.get('ok'),environment=h.get('environment'),ready=d.get('ready'),writable=d.get('writable'),error=d.get('error'),rssBytes=d.get('rssBytes'),containerMemory=d.get('containerMemory'),backup=backup,reports=d.get('reports'))
  healthy=h.get('ok') and h.get('environment')==label and d.get('ready') and d.get('writable') and d.get('error') is None
  applied=advice.get('supported') and advice.get('files',0)>0 and advice.get('failures')==0 and backup.get('lastSuccessAt',0)>start*1000
  if healthy and applied:
   if good_since is None:good_since=time.time()
   if time.time()-good_since>=30:
    row['verified']=True;(root/('qa/'+label+'-verified.json')).write_text(json.dumps(row,ensure_ascii=False,indent=2)+'\n')
  else:good_since=None
 except Exception as e:row['requestError']=str(e);good_since=None
 with (root/('qa/'+label+'-health.jsonl')).open('a') as f:f.write(json.dumps(row,ensure_ascii=False)+'\n')
 state=(row.get('requestError'),row.get('ready'),bool(row.get('backup',{}).get('cacheAdvice')),row.get('backup',{}).get('lastSuccessAt'),row.get('reports',{}).get('active'))
 if state!=last or row.get('verified'):print(json.dumps(row,ensure_ascii=False),flush=True);last=state
 if row.get('verified'):break
 time.sleep(10)
else:raise SystemExit('Backup/cache verification deadline')
