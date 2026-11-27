"""Bounded, read-only rollout check; stores only public operational metadata."""
import hashlib
import json
from pathlib import Path
import time
import urllib.request

directory=Path(__file__).resolve().parent
expected=(directory/'expected-admin-sha256.txt').read_text().strip()
base='https://nham-nhanh-giai-doan-1-production.up.railway.app'
deadline=time.monotonic()+540
rows=[]
last=None
live_html=False
proxy_html=False
while time.monotonic()<deadline:
    row={'atUtc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())}
    try:
        with urllib.request.urlopen(base+'/health',timeout=15) as response:
            health=json.load(response)
        db=health['database']
        row.update(ready=db['ready'],writable=db['writable'],error=db['error'],reports=db.get('reports'),backup=db.get('backup'))
        if not live_html:
            with urllib.request.urlopen(base+'/admin',timeout=15) as response:
                actual=hashlib.sha256(response.read()).hexdigest()
            live_html=actual==expected
        if live_html and not proxy_html:
            with urllib.request.urlopen('https://nham-nhanh.vercel.app/admin',timeout=15) as response:
                actual=hashlib.sha256(response.read()).hexdigest()
            proxy_html=actual==expected
        row.update(adminExact=live_html,proxyAdminExact=proxy_html)
    except Exception as error:
        row['requestError']=str(error)
    rows.append(row)
    (directory/'split-rollout.json').write_text(json.dumps(rows,indent=2))
    state={k:v for k,v in row.items() if k!='atUtc'}
    if state!=last:
        print(json.dumps(row),flush=True)
        last=state
    report=row.get('reports') or {}
    if live_html and proxy_html and row.get('ready') and row.get('writable') and report.get('heapMiB')==8192 and report.get('lastCompletedAt') and not report.get('active'):
        print('PASS new admin HTML exact on Railway and Vercel, DB ready/writable, heap 8192 and report completed.',flush=True)
        break
    time.sleep(15)
else:
    raise SystemExit('Rollout observation deadline reached; inspect saved evidence before reporting success.')
