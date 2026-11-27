from pathlib import Path
import json,plistlib,hashlib,subprocess,datetime
app=Path('../app-ui-audit-fixes-20261028/work/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app')
info=plistlib.loads((app/'Info.plist').read_bytes());privacy=[]
for p in sorted(app.rglob('PrivacyInfo.xcprivacy')):
 data=plistlib.loads(p.read_bytes());privacy.append({'path':str(p.relative_to(app)),'tracking':data.get('NSPrivacyTracking'),'trackingDomains':data.get('NSPrivacyTrackingDomains',[]),'accessedAPIs':data.get('NSPrivacyAccessedAPITypes',[]),'collectedData':data.get('NSPrivacyCollectedDataTypes',[])})
config=json.loads(Path('app.json').read_text())['expo']
b=(app/'main.jsbundle').read_bytes();contains=lambda s:s.encode() in b or s.encode('utf-16le') in b
assert info['CFBundleIdentifier']==config['ios']['bundleIdentifier']
assert info['UIDeviceFamily']==[1,2]
assert set(['vi','en'])<=set(info['CFBundleLocalizations'])
assert info['NSAppTransportSecurity']['NSAllowsArbitraryLoads'] is False
assert not any(k in info for k in ['NSMicrophoneUsageDescription','NSCameraUsageDescription','NSPhotoLibraryUsageDescription'])
assert not contains('HomeFixtures') and not contains('ResultFixtures')
assert contains('nham-nhanh-giai-doan-1-production.up.railway.app') and contains('nham-nhanh.vercel.app')
assert (app/'www.bundle').is_dir()
subprocess.run(['codesign','--verify','--deep','--strict',str(app)],check=True,capture_output=True)
row={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'appSource':'091a4f317e30bdd714062da5fada659e22945c46','status':'PASS','localVersion':info['CFBundleShortVersionString'],'localBuild':info['CFBundleVersion'],'sha256':hashlib.sha256(b).hexdigest(),'deviceFamilies':info['UIDeviceFamily'],'localizations':info['CFBundleLocalizations'],'ats':info['NSAppTransportSecurity'],'fixturesAbsent':True,'productionEndpointsPresent':True,'practiceDomPackaged':True,'codeSignature':'PASS','privacyManifests':privacy,'limitation':'Development-signed existing .app, not a new App Store IPA or device acceptance; SDK declarations are not proof of App Privacy form accuracy.'}
Path('../../outputs/app-release-qa-2026-10-28/release-package.json').write_text(json.dumps(row,indent=2))
print(json.dumps({k:v for k,v in row.items() if k!='privacyManifests'},indent=2));print('Privacy manifests:',len(privacy))
