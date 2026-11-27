import hashlib,json,pathlib,plistlib,subprocess

root=pathlib.Path(__file__).resolve().parents[2]/'work/app-ui-audit-fixes-20261028'
app=root/'work/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app'
info=plistlib.loads((app/'Info.plist').read_bytes())
assert info['CFBundleIdentifier']=='com.nhamnhanh.app'
assert info['CFBundleShortVersionString']=='1.0.0'
assert info['CFBundleVersion']=='19'
bundle=(app/'main.jsbundle').read_bytes()
contains=lambda s:s.encode() in bundle or s.encode('utf-16le') in bundle
assert not contains('HomeFixtures') and not contains('ResultFixtures')
assert contains('nham-nhanh-giai-doan-1-production.up.railway.app')
assert contains('nham-nhanh.vercel.app')
assert (app/'www.bundle').is_dir()
subprocess.run(['codesign','--verify','--deep','--strict',str(app)],check=True,capture_output=True)
source=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()
assert source=='091a4f317e30bdd714062da5fada659e22945c46'
assert not subprocess.check_output(['git','status','--porcelain'],cwd=root,text=True).strip()
result={'sourceCommit':source,'appPath':str(app),'version':info['CFBundleShortVersionString'],'localBuild':info['CFBundleVersion'],'bundleIdentifier':info['CFBundleIdentifier'],'mainBundleSha256':hashlib.sha256(bundle).hexdigest(),'mainBundleBytes':len(bundle),'fixtureModulesAbsent':True,'productionEndpointsEmbedded':True,'practiceDomPackaged':True,'codeSignature':'PASS','installed':False,'launched':False,'note':'Development-signed local device build; installation and launch are verified separately. Not a TestFlight upload or new Store build allocation.'}
(pathlib.Path(__file__).parent/'build-verification.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
