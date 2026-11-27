"""Public release checks; saves hashes and safe health fields, never cookies or player data."""
import datetime, hashlib, json, pathlib, re, sys, urllib.request

ROOT=pathlib.Path(__file__).resolve().parent
BASE='https://nham-nhanh.vercel.app'
rows=[]
for path in ['/', '/manifest.webmanifest','/manifest-ios.webmanifest','/apple-touch-icon.png','/icon-192.png','/icon-512.png','/homescreen-sw.js','/privacy.html','/privacy.en.html']:
    with urllib.request.urlopen(BASE+path,timeout=30) as r:
        data=r.read(); rows.append(dict(path=path,status=r.status,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),type=r.headers.get('Content-Type')))
        if path=='/': bundle=re.search(rb'src="([^"]+index-[^"]+\.js)"',data).group(1).decode()
with urllib.request.urlopen(BASE+bundle,timeout=60) as r:
    data=r.read(); row=dict(path=bundle,status=r.status,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),version=b'2026-11-03-tracking-versus-invite-v1' in data)
    local=pathlib.Path('/tmp/nn-prod-export-20261103')/bundle.lstrip('/')
    row['matchesLocalExport']=local.exists() and local.read_bytes()==data
    rows.append(row)
with urllib.request.urlopen('https://www.nhamnhanh.com/',timeout=30) as r:
    rows.append(dict(path='www.nhamnhanh.com/',status=r.status,finalUrl=r.url))
with urllib.request.urlopen(BASE+'/admin',timeout=60) as r:
    data=r.read(); expected=pathlib.Path('/tmp/nn-prod-admin-expected.html').read_bytes()
    rows.append(dict(path='/admin',status=r.status,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),matchesLocalRenderer=data==expected,channelSection='Chuyển trình duyệt & màn hình chính'.encode() in data))
with urllib.request.urlopen('https://nham-nhanh-giai-doan-1-production.up.railway.app/health',timeout=30) as r:
    h=json.load(r); d=h.get('database',{}); health=dict(status=r.status,environment=h.get('environment'),ready=d.get('ready'),writable=d.get('writable'),error=d.get('error'),freeBytes=d.get('freeBytes'),backup=d.get('backup'),reports=d.get('reports'),versusRules=h.get('versusRules'))
out=dict(atVN=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),assets=rows,health=health)
dest=ROOT/'qa'/((sys.argv[1] if len(sys.argv)>1 else 'public')+'.json')
dest.write_text(json.dumps(out,indent=2,ensure_ascii=False))
print(json.dumps(out,ensure_ascii=False))
