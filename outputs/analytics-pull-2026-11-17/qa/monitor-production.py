"""Bounded release health monitor; stores operational aggregates only."""
from pathlib import Path
import json,time,urllib.request,datetime
root=Path(__file__).resolve().parent
url='https://nham-nhanh-giai-doan-1-production.up.railway.app/health'
stop=root/'monitor-stop'
end=time.monotonic()+7200
with (root/'production-health.jsonl').open('a') as out:
    while time.monotonic()<end and not stop.exists():
        start=time.monotonic()
        row={'atVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat()}
        try:
            with urllib.request.urlopen(url,timeout=8) as response:
                data=json.load(response)
                row.update(status=response.status,environment=data.get('environment'),ok=data.get('ok'))
            db=data.get('database',{})
            row.update(ready=db.get('ready'),writable=db.get('writable'),freeBytes=db.get('freeBytes'),backupAt=db.get('backup',{}).get('lastSuccessAt'),backupBytes=db.get('backup',{}).get('bytes'),heapBytes=db.get('heapBytes'),rssBytes=db.get('rssBytes'),eventLoopMaxMs=db.get('eventLoopMaxMs'),dataWork=db.get('dataWork'),reportActive=db.get('reports',{}).get('active'))
        except Exception as error:
            row['error']=type(error).__name__
            row['status']=getattr(error,'code',None)
        row['elapsedMs']=round((time.monotonic()-start)*1000)
        out.write(json.dumps(row)+'\n');out.flush()
        time.sleep(3)
