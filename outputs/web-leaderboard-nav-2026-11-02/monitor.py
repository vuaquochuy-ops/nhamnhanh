import urllib.request,json,datetime,time,re,hashlib,pathlib
root=pathlib.Path(__file__).parent
urls={'web':'https://nham-nhanh.vercel.app/','health':'https://nham-nhanh-giai-doan-1-production.up.railway.app/health'}
for i in range(4):
 row={'timeVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat()}
 for name,url in urls.items():
  try:
   with urllib.request.urlopen(url,timeout=8) as r: data=r.read(); row[name]={'status':r.status}
   if name=='web': row[name]['scripts']=re.findall(r'<script[^>]+src="([^"]+)"',data.decode())
   else:
    h=json.loads(data); (root/'health-latest.json').write_text(json.dumps(h,ensure_ascii=False,indent=2)); row[name]['body']=h
  except Exception as e: row[name]={'error':str(e)}
 with (root/'rollout.ndjson').open('a') as f: f.write(json.dumps(row,ensure_ascii=False)+'\n')
 print(json.dumps(row,ensure_ascii=False),flush=True)
 if i<3: time.sleep(5)
