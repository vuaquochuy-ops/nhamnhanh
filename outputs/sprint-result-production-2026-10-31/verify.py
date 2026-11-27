"""Verify production artifact and anonymous start-ticket field; never save cookies/ticket IDs."""
import hashlib
import http.cookiejar
import json
from pathlib import Path
import re
import time
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

base='https://nham-nhanh.vercel.app';backend='https://nham-nhanh-giai-doan-1-production.up.railway.app'
out=Path(__file__).parent
started=time.perf_counter();health=json.load(urllib.request.urlopen(backend+'/health',timeout=20));healthms=(time.perf_counter()-started)*1000
assert health['ok'] and health['storageReady'] and health['database']['ready'] and health['database']['writable']
html=urllib.request.urlopen(base,timeout=20).read().decode();asset=re.search(r'src="([^"]*index-[^"]+\.js)"',html).group(1)
remote=urllib.request.urlopen(base+'/'+asset.lstrip('/'),timeout=30).read()
local=Path('/private/tmp/nham-sprint-production-20261031/web')/asset.lstrip('/')
assert b'2026-10-31-sprint-result' in remote and b'sprint-v1' in remote
snapshot=json.loads(Path('work/sprint-result-20261031/src/engine/sprintFieldSnapshot.json').read_text())
assert str(snapshot[0]['at']).encode() in remote
opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
with opener.open(base+'/api/me',timeout=20) as response:response.read()
req=urllib.request.Request(base+'/api/start',data=json.dumps({'mode':'sprint','masteryVersion':'sprint-mastery-v3'}).encode(),headers={'Content-Type':'application/json','X-Nham-Client':'1','Origin':base})
t=time.perf_counter()
with opener.open(req,timeout=20) as response:ticket=json.load(response)
requestms=(time.perf_counter()-t)*1000
field=ticket.get('field');assert field and field['version']=='sprint-mastery-v3' and field['tier']==ticket['sprintTier'] and field['total']>20
assert len(field.get('q',[]))==201 or len(field.get('exact',[]))==field['total']
row={'verifiedAtVN':datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat(),'web':base,'backend':backend,'commit':'25de3eb8971b7dd5ffe7997ae2049999d9eda5a0','health':{'ok':health['ok'],'storageReady':health['storageReady'],'databaseReady':health['database']['ready'],'databaseWritable':health['database']['writable'],'backup':health['database']['backup'],'requestMs':round(healthms,1),'eventLoopMaxMs':health['database'].get('eventLoopMaxMs')},'artifact':{'path':asset,'sha256':hashlib.sha256(remote).hexdigest(),'localByteMatch':local.exists() and local.read_bytes()==remote,'appVersion':'2026-10-31-sprint-result','embeddedSnapshotAt':snapshot[0]['at']},'ticket':{'masteryVersion':ticket['masteryVersion'],'sprintTier':ticket['sprintTier'],'fieldTotal':field['total'],'fieldVersion':field['version'],'fieldAgeMs':round(time.time()*1000-field['at']),'quantiles':len(field.get('q',[])),'requestMs':round(requestms,1)}}
(out/'verification.json').write_text(json.dumps(row,ensure_ascii=False,indent=2)+'\n');print(json.dumps(row,ensure_ascii=False))
