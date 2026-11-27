import datetime as dt,hashlib,json,os,pathlib,re,sys,urllib.request,urllib.error
root=pathlib.Path(__file__).resolve().parent
base=sys.argv[1].rstrip('/'); dist=pathlib.Path(sys.argv[2]); label=sys.argv[3]
now=lambda:dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).isoformat(timespec='seconds')
def get(path):
 req=urllib.request.Request(base+path,headers={'Cache-Control':'no-cache'})
 with urllib.request.urlopen(req,timeout=20) as r:return r.read(),r.headers,r.geturl(),r.status
out={'checked_vn':now(),'base':base}
a,h,url,status=get('/.well-known/apple-app-site-association');expected=(dist/'.well-known/apple-app-site-association').read_bytes()
assert url==base+'/.well-known/apple-app-site-association','AASA redirected'
assert h.get_content_type()=='application/json',h.get('content-type')
assert json.loads(a)==json.loads(expected),'AASA not source exact'
components=json.loads(a)['applinks']['details'][0]['components']
assert {'#':'no_universal_links','exclude':True} in components
for query,value in [('group','??????'),('vs','??????'),('c','?*'),('mode','sprint')]:assert {'/':'/','?':{query:value}} in components
assert {'/':'/','#':'reset=*'} in components and {'/':'/r/*'} in components
out['aasa']={'status':status,'contentType':h.get('content-type'),'redirect':False,'vs':True,'allPreviousLinks':True,'exact':True}
phrases={
'privacy.html':['Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng.','Số điện thoại khôi phục'],
'privacy.en.html':['In the Nhẩm Nhanh app on iPhone, iPad and Android, you can turn this off in Account → Privacy → Usage analytics.','Recovery phone numbers']}
for name,checks in phrases.items():
 body,h,_,status=get('/'+name); plain=re.sub('<[^>]+>','',body.decode());assert all(s in plain for s in checks)
 assert body==(dist/name).read_bytes(),name+' not byte exact'
 out[name]={'status':status,'exact':True,'appOptOutSentence':True,'recoveryPhonePreserved':True,'webToggleAdded':False}
html,_,_,_=get('/');bundle=re.search(r'src="([^"]*index-[a-f0-9]+\.js)"',html.decode()).group(1)
js,_,_,_=get(bundle);local=dist/bundle.lstrip('/');assert local.exists(),bundle+' missing in expected dist';assert js==local.read_bytes(),'Bundle mismatch'
out['bundle']={'path':bundle,'sha256':hashlib.sha256(js).hexdigest(),'exact':True}
try:
 body,h,_,status=get('/.well-known/assetlinks.json');json.loads(body);out['android_assetlinks']={'status':status,'validJson':True,'contentType':h.get('content-type')}
except Exception as e:out['android_assetlinks']={'validJson':False,'error':str(e)}
(root/(label+'-public.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=2))
