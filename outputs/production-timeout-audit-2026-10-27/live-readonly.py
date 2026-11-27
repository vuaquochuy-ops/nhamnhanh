import urllib.request,http.cookiejar,json,time,datetime,concurrent.futures,pathlib
out=pathlib.Path(__file__).parent
base='https://nham-nhanh-giai-doan-1-production.up.railway.app'
jar=http.cookiejar.CookieJar();client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
def request(url,opener=None):
 start=time.monotonic();result={'atVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'url':url}
 try:
  req=urllib.request.Request(url,headers={'X-Nham-Client':'1'})
  with (opener or urllib.request.build_opener()).open(req,timeout=12) as r:
   result.update(status=r.status,timing=r.headers.get('server-timing'));raw=r.read()
   if url.endswith('/health'):
    d=json.loads(raw);result['database']={k:d.get('database',{}).get(k) for k in ['ready','writable','error','eventLoopMaxMs']};result['ok']=d.get('ok');result['rules']=d.get('rules')
   elif '/api/training' in url:
    d=json.loads(raw);result['keys']=sorted(d);result['environment']=d.get('environment');result['hasLibraryHome']='libraryHome' in d
 except Exception as e:result['error']=str(e)
 result['elapsedMs']=round((time.monotonic()-start)*1000,2);return result
rows=[]
for i in range(5):
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  jobs=[pool.submit(request,base+'/health'),pool.submit(request,base+'/api/training?hub=1&view=library-v2',client),pool.submit(request,'https://nham-nhanh.vercel.app/api/training?hub=1&view=library-v2')]
  for job in jobs:rows.append(job.result())
 if i<4:time.sleep(3)
(out/'live-readonly.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False));print(json.dumps(rows,ensure_ascii=False))
