"""Release smoke test: public bundle/health and an isolated synthetic guest, no player accounts."""
import datetime,hashlib,http.cookiejar,json,math,pathlib,re,time,urllib.error,urllib.request,uuid
OUT=pathlib.Path(__file__).resolve().parent
HUB=OUT.parent.parent
BUILD=json.loads((OUT/'build.json').read_text())
BASE='https://nham-nhanh.vercel.app'
BACK='https://nham-nhanh-giai-doan-1-production.up.railway.app'
jar=http.cookiejar.CookieJar();opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar));rows=[]
def req(url,body=None,expected=200):
    headers={'Origin':BASE,'x-nham-client':'1','Cache-Control':'no-cache'}
    if body is not None:headers['Content-Type']='application/json'
    start=time.monotonic();r=opener.open(urllib.request.Request(url,data=None if body is None else json.dumps(body).encode(),headers=headers),timeout=30)
    with r:
        data=r.read();assert r.status==expected
        rows.append({'operation':url.split(BASE)[-1] if url.startswith(BASE) else 'backend-health','status':r.status,'totalMs':round((time.monotonic()-start)*1000,1)})
        return json.loads(data) if 'json' in r.headers.get('content-type','') else data
html=req(BASE+'/?qa-release='+uuid.uuid4().hex).decode()
path=re.findall(r'src="([^"]*static/js/web/index-[^"]+\.js)"',html)[0]
assert path.rsplit('/',1)[-1]==BUILD['bundle'],path
bundle=req(BASE+path if path.startswith('/') else BASE+'/'+path)
assert hashlib.sha256(bundle).hexdigest()==BUILD['sha256']
health=req(BACK+'/health');assert health['ok'] and health['storageReady'] and health['database']['ready'];assert health['environment']=='production';assert health['versusRules']=='vs6' and health['versusExperiment'] is None
hub=req(BASE+'/api/training?hub=1&view=library-v2');assert hub['environment']=='production' and hub['libraryV2']['completion']=={} and not hub['libraryHome']['directions']
policy='practice-library-v2';course='M3';record=None

def command(action,**more):
    global record
    body={'policyVersion':policy,'requestId':'qa-journal-'+uuid.uuid4().hex,'courseId':course,'action':action}
    if record:body.update(revision=record['revision'],epoch=record['epoch'],token=record['state']['runId'])
    body.update(more)
    response=req(BASE+'/api/training',body);record=response['libraryV2']['sessions'][course];return body,response
command('OPEN',source='free',journalVersion=1);assert record['journal']['seq']==0
command('START',phase='exam',journalVersion=1)
content=json.loads((HUB/'work/practice-journal-sync-20261027/src/training/library/learning-library.json').read_text());c=next(c for c in content['courses'] if c['id']==course)
jid=record['journal']['id'];token=record['state']['runId'];q=c['questions'][record['state']['questionOrder'][0]];assert q['targetMs']>2300

def step(action,seq,ms,**more):return {'action':action,'token':token,'journal':{'id':jid,'seq':seq,'ms':ms},**more}
time.sleep(2.3)
body,response=command('BATCH',batch=[step('BEGIN',1,0),step('SUBMIT',2,2300,answer=str(q['answer']),elapsed=2300),step('EXAM_NEXT',3,2300)])
assert record['state']['examRows'][0]['kind']=='qualified' and record['state']['index']==1
replay=req(BASE+'/api/training',body);assert replay==response
q=c['questions'][record['state']['questionOrder'][1]];budget=max(3000,math.floor(2600*q['d']+.5));token=record['state']['runId']
time.sleep(budget/1000)
command('BATCH',batch=[step('BEGIN',4,2300),step('TIMEOUT',5,2300+budget),step('EXAM_NEXT',6,2300+budget)])
assert record['state']['index']==2 and len(record['state']['examRows'])==2 and record['state']['examRows'][1]['kind']=='timeout'
assert not record['state']['completion'][course].get('exam')
token=record['state']['runId'];command('FINISH',journal={'id':jid,'seq':7,'ms':2300+budget})
assert record['state']['view']=='result' and record['state']['endedEarly'] and not record['state']['completion'][course].get('exam')
old=jid;command('OPEN',journalVersion=1);assert record['journal']['id']!=old and record['journal']['seq']==0 and len(record['state']['examRows'])==2
fresh=urllib.request.urlopen(urllib.request.Request(BASE+'/api/training?hub=1&view=library-v2',headers={'Cache-Control':'no-cache'}),timeout=30)
with fresh:isolated=json.load(fresh)
assert isolated['libraryV2']['completion']=={}
rows.append({'operation':'new independent guest','status':200})
result={'status':'PASS','timeUtc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'timeVn':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),'source':BUILD['source'],'bundle':BUILD['bundle'],'sha256':BUILD['sha256'],'requests':len(rows),'checks':['exact deployed bundle hash','backend production/database ready','1v1 remains vs6 with experiment stopped','fresh isolated practice owner','journal opt-in','BEGIN+SUBMIT2300ms same BATCH qualified','exact replay idempotent','BEGIN+TIMEOUT same BATCH saved and advances','early FINISH never awards Master','reload creates new journal and retains rows','new owner remains isolated'],'rows':rows,'scope':'public web/backend and fresh synthetic guests only; no real player account, ranked game, Master or fixture mutation; no browser/device acceptance'}
(OUT/'live-qa.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='rows'},ensure_ascii=False,indent=2))
