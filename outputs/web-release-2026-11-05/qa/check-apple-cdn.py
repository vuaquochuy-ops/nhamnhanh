import datetime as dt,json,pathlib,urllib.request,urllib.error
root=pathlib.Path(__file__).resolve().parent
out={'checked_vn':dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).isoformat(timespec='seconds')}
for label,url in [('origin','https://nham-nhanh.vercel.app/.well-known/apple-app-site-association'),('appleCdn','https://app-site-association.cdn-apple.com/a/v1/nham-nhanh.vercel.app')]:
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'Cache-Control':'no-cache'}),timeout=20) as r:
   body=r.read();a=json.loads(body);cs=a['applinks']['details'][0]['components'];out[label]={'status':r.status,'url':r.geturl(),'contentType':r.headers.get('content-type'),'vs':any(c.get('?',{}).get('vs')=='??????' for c in cs),'appIDs':a['applinks']['details'][0]['appIDs'],'components':cs,'cacheControl':r.headers.get('cache-control'),'age':r.headers.get('age')}
 except Exception as e:out[label]={'error':str(e),'vs':False}
with (root/'apple-cdn-checks.jsonl').open('a') as f:f.write(json.dumps(out,ensure_ascii=False)+'\n')
(root/'apple-cdn-latest.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps(out,ensure_ascii=False))
