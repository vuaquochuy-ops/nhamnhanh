import datetime as dt,json,pathlib,subprocess,time,urllib.request,sys,hashlib,re
label,sha=sys.argv[1:3]; stage=label=='staging';root=pathlib.Path(__file__).resolve().parent
base='https://nham-practice-web-staging.up.railway.app' if stage else 'https://nham-nhanh.vercel.app'
backend=base if stage else 'https://nham-nhanh-giai-doan-1-production.up.railway.app'
dist=root.parents[2]/'work/web-release-20261105'/('dist-staging' if stage else 'dist')
start=time.time();verified_at=None;last=None;samples=[];statuses=[]
now=lambda:dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).isoformat(timespec='seconds')
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'Cache-Control':'no-cache'}),timeout=12) as r:return r.read()
for n in range(180):
 row={'checked_vn':now()}
 if n%4==0:
  try: statuses=json.loads(subprocess.check_output(['gh','api',f'repos/vuaquochuy-ops/nham-nhanh-giai-doan-1/commits/{sha}/status','--jq','[.statuses[] | {context,state,target_url}]'],text=True,timeout=15))
  except Exception as e:row['status_error']=str(e)
 row['deployments']=statuses
 try:
  h=json.loads(get(backend+'/health'));d=h['database'];row['health']={k:h.get(k) for k in ['ok','environment','storageReady','rooms','players']};row['health'].update({k:d.get(k) for k in ['ready','writable','error','backup','freeBytes']})
 except Exception as e:row['health_error']=str(e)
 healthy=row.get('health',{});ready=all(healthy.get(k) for k in ['ok','storageReady','ready','writable']) and healthy.get('error') is None and healthy.get('environment')==('staging' if stage else 'production')
 railway=[s for s in statuses if 'railway.com' in s['target_url']]; vercel=[s for s in statuses if s['context']=='Vercel'];deployed=bool(railway) and railway[0]['state']=='success' and (stage or bool(vercel) and vercel[0]['state']=='success')
 if ready and deployed and verified_at is None:
  try:
   result=subprocess.run(['python3',str(root/'check-public.py'),base,str(dist),label],capture_output=True,text=True,timeout=90)
   assert result.returncode==0,result.stderr[-500:]
   row['publicExact']=True
   backup=healthy.get('backup') or {};row['freshStartupBackup']=backup.get('lastSuccessAt',0)>start*1000
   assert row['freshStartupBackup'],'No fresh startup backup yet'
   verified_at=time.time();row['verified']=True;(root/(label+'-verification.json')).write_text(json.dumps(row,ensure_ascii=False,indent=2)+'\n')
  except Exception as e:row['verification_error']=str(e)
 samples.append(row)
 with (root/(label+'-rollout.jsonl')).open('a') as f:f.write(json.dumps(row,ensure_ascii=False)+'\n')
 state=(row.get('health_error'),ready,deployed,bool(verified_at),tuple((s['context'],s['state']) for s in statuses))
 if state!=last:print(json.dumps(row,ensure_ascii=False),flush=True);last=state
 if verified_at and (stage or time.time()-verified_at>=900):
  after=[r for r in samples if r['checked_vn']>=(json.loads((root/(label+'-verification.json')).read_text())['checked_vn'])]
  bad=[r for r in after if r.get('health_error') or not r.get('health',{}).get('ready') or not r.get('health',{}).get('writable') or r.get('health',{}).get('error') is not None]
  summary={'finished_vn':now(),'commit':sha,'monitorSecondsAfterVerification':round(time.time()-verified_at),'samplesAfterVerification':len(after),'badSamples':len(bad),'last':row}
  (root/(label+'-monitor-final.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print('COMPLETE '+json.dumps(summary,ensure_ascii=False),flush=True);sys.exit(0 if not bad else 1)
 time.sleep(15)
raise SystemExit('Observation deadline reached')
