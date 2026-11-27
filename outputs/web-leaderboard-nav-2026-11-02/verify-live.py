import urllib.request,json,datetime,re,hashlib,pathlib
root=pathlib.Path(__file__).parent
report={'timeVN':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'checks':[]}
def read(url):
 with urllib.request.urlopen(url,timeout=15) as r:return r.status,r.read()
status,page=read('https://nham-nhanh.vercel.app/')
script=re.search(r'<script[^>]+src="([^"]+)"',page.decode())[1]
s,body=read('https://nham-nhanh.vercel.app'+script)
report['web']={'status':status,'bundleStatus':s,'bundle':script,'bytes':len(body),'sha256':hashlib.sha256(body).hexdigest()}
for tier in ['all','1','2','3','4','5']:
 url='https://nham-nhanh.vercel.app/api/leaderboard?mode=sprint&tier='+tier
 try:
  status,body=read(url);b=json.loads(body)
  report['checks'].append({'mode':'sprint','tierRequested':tier,'status':status,'rules':b.get('rules'),'tier':b.get('tier'),'total':b.get('total'),'rowCount':len(b.get('rows',[]))})
 except Exception as e:report['checks'].append({'tierRequested':tier,'error':str(e)})
(root/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
