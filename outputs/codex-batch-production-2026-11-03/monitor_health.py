import datetime,json,pathlib,time,urllib.request,urllib.error
p=pathlib.Path(__file__).resolve().parent/'qa'/'rollout-health.jsonl'
ready=0
for _ in range(100):
    x={'atVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat()}
    try:
        with urllib.request.urlopen('https://nham-nhanh-giai-doan-1-production.up.railway.app/health',timeout=20) as r:
            h=json.load(r);d=h.get('database',{});x.update(status=r.status,environment=h.get('environment'),ready=d.get('ready'),writable=d.get('writable'),error=d.get('error'),backup=d.get('backup'),freeBytes=d.get('freeBytes'),reports=d.get('reports'))
            ready=ready+1 if d.get('ready') and d.get('writable') and d.get('backup',{}).get('lastSuccessAt',0)>1793697326165 else 0
    except urllib.error.HTTPError as e:x['status']=e.code;ready=0
    except Exception as e:x['errorType']=type(e).__name__;ready=0
    with p.open('a') as f:f.write(json.dumps(x)+'\n')
    if ready>=3:break
    time.sleep(15)
