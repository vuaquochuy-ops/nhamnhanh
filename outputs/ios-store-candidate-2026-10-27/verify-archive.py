"""Inspect a local Xcode archive; never uploads, signs, or reads credentials."""
import hashlib,json,pathlib,plistlib,subprocess,sys

archive=pathlib.Path(sys.argv[1]).resolve()
out=pathlib.Path(__file__).parent/'archive-verification.json'
info=plistlib.loads((archive/'Info.plist').read_bytes())
app=archive/'Products/Applications'/info['ApplicationProperties']['ApplicationPath'].split('/')[-1]
meta=plistlib.loads((app/'Info.plist').read_bytes())
assert meta['CFBundleIdentifier']=='com.nhamnhanh.app'
assert meta['CFBundleShortVersionString']=='1.0.0'
assert meta['CFBundleVersion']=='19'
assert set(meta['UIDeviceFamily'])=={1,2}
bundle=(app/'main.jsbundle').read_bytes()
def contains(text):return text.encode() in bundle or text.encode('utf-16le') in bundle
assert contains('nham-nhanh-giai-doan-1-production.up.railway.app'),'production backend missing'
assert contains('nham-nhanh.vercel.app'),'production site missing'
assert not contains('ResultFixtures'),'development result fixture bundled'
assert (app/'www.bundle').exists(),'packaged practice DOM missing'
subprocess.run(['codesign','--verify','--deep','--strict',str(app)],check=True,capture_output=True)
sign=subprocess.run(['codesign','-d','--entitlements',':-',str(app)],check=True,capture_output=True)
ent=plistlib.loads(sign.stdout)
assert ent.get('com.apple.developer.team-identifier')=='FARB3T6LA6'
privacy=[]
for p in app.rglob('PrivacyInfo.xcprivacy'):
 d=plistlib.loads(p.read_bytes());privacy.append({'path':str(p.relative_to(app)),'tracking':d.get('NSPrivacyTracking'),'accessedApiCategories':[x.get('NSPrivacyAccessedAPIType') for x in d.get('NSPrivacyAccessedAPITypes',[])]})
result={'archive':str(archive),'app':str(app),'createdAt':str(info.get('CreationDate')),'bundleIdentifier':meta['CFBundleIdentifier'],'version':meta['CFBundleShortVersionString'],'build':meta['CFBundleVersion'],'families':meta['UIDeviceFamily'],'mainBundleSha256':hashlib.sha256(bundle).hexdigest(),'mainBundleBytes':len(bundle),'productionEndpointsEmbedded':True,'practiceDomPackaged':True,'developmentResultFixtureAbsent':True,'codeSignatureVerification':'PASS','developmentEntitlement':ent.get('get-task-allow'),'privacyManifests':privacy,'uploaded':False,'deviceAcceptance':'Pending','note':'Local archive verification does not establish distribution export, Apple validation, TestFlight availability or device acceptance.'}
out.write_text(json.dumps(result,indent=2,ensure_ascii=False));print(json.dumps({k:v for k,v in result.items() if k!='privacyManifests'},ensure_ascii=False))
