// Kiểm tra sản phẩm CNG thật; không thay kiểm thử APK hoặc thiết bị.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const config=JSON.parse(read('app.json')).expo;
assert.equal(config.android.package,'com.nhamnhanh.app');assert.equal(config.orientation,'portrait');assert.equal(config.userInterfaceStyle,'light');
assert.equal(config.android.intentFilters,undefined,'App Links chờ Phase B');assert.equal(config.android.versionCode,undefined,'Version code để remote EAS quản ở Phase C');
const main=read('android/app/src/main/AndroidManifest.xml');
const allowed=['android.permission.INTERNET','android.permission.MODIFY_AUDIO_SETTINGS','android.permission.VIBRATE'];
const permissions=[...main.matchAll(/<uses-permission\b([^>]*)\/>/g)].filter(m=>!m[1].includes('tools:node="remove"')).map(m=>m[1].match(/android:name="([^"]+)"/)[1]);
assert.deepEqual(permissions.sort(),allowed.sort());
for(const permission of config.android.blockedPermissions)assert(main.includes(`android:name="${permission}" tools:node="remove"`));
assert(main.includes('android:usesCleartextTraffic="false"'));assert(main.includes('android:windowSoftInputMode="adjustResize"'));assert(main.includes('android:screenOrientation="portrait"'));
for(const variant of ['debug','debugOptimized']){
 const manifest=read(`android/app/src/${variant}/AndroidManifest.xml`);
 assert(!manifest.includes('usesCleartextTraffic="true"'));assert(!manifest.includes('SYSTEM_ALERT_WINDOW'));
}
assert(read('android/gradle.properties').includes('edgeToEdgeEnabled=true'));
assert(read('android/app/src/main/res/values/strings.xml').includes('>light</string>'));
const catalog=read('node_modules/react-native/gradle/libs.versions.toml');
const compile=Number(catalog.match(/^compileSdk = "(\d+)"/m)[1]),target=Number(catalog.match(/^targetSdk = "(\d+)"/m)[1]);assert(target>=36);assert(compile>=target);
const linked=JSON.parse(cp.execFileSync(path.join(root,'node_modules/.bin/expo-modules-autolinking'),['resolve','--platform','android','--json'],{cwd:root,encoding:'utf8'}));
for(const name of ['nham-feedback','nham-pencil'])assert(!linked.modules.some(m=>m.packageName===name));
assert(!JSON.stringify(linked).match(/NhamFeedback|NhamPencil|mlkit|digital.ink/i));
console.log(JSON.stringify({status:'PASS',scope:'generated CNG source, not merged APK or device',compileSdk:compile,targetSdk:target,permissions,cleartext:false,appleModulesLinked:false}));
