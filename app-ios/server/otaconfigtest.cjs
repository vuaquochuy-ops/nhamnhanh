const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),config=require('../app.json').expo,eas=require('../eas.json');
assert(require('semver').satisfies(require('../node_modules/expo-updates/package.json').version,require('../node_modules/expo/bundledNativeModules.json')['expo-updates']));
assert.equal(config.updates.url,'https://u.expo.dev/'+config.extra.eas.projectId);assert.deepEqual(config.runtimeVersion,{policy:'fingerprint'});
assert.equal(config.updates.enabled,true);assert.equal(config.updates.checkAutomatically,'ON_LOAD');assert.equal(config.updates.fallbackToCacheTimeout,0);
assert.equal(config.updates.disableAntiBrickingMeasures,undefined);assert.equal(config.updates.useEmbeddedUpdate,undefined);
assert.equal(eas.build.production.channel,'production');assert.equal(eas.build.preview.channel,'preview');
(async()=>{
 const r=await esbuild.build({entryPoints:[path.join(root,'src/account/updateMetadata.native.ts')],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'updates-host',setup(b){b.onResolve({filter:/^(react-native|expo-updates)$/},a=>({path:a.path,namespace:'host'}));b.onLoad({filter:/.*/,namespace:'host'},a=>({contents:a.path==='react-native'?`export const Platform=__test.platform;`:`export const isEnabled=__test.enabled,updateId=__test.id,runtimeVersion=__test.runtime,channel=__test.channel,isEmbeddedLaunch=__test.embedded;`,loader:'js'}));}}]});
 function host(overrides){const state={platform:{OS:'ios'},enabled:true,id:'11111111-2222-4333-8444-555555555555',runtime:'a'.repeat(40),channel:'production',embedded:false,...overrides},box={module:{exports:{}},__test:state};vm.runInNewContext(r.outputFiles[0].text,box);return JSON.parse(JSON.stringify(box.module.exports.visitUpdateMetadata()));}
 assert.equal(host({}).isEmbeddedLaunch,false);assert.equal(host({embedded:true,id:null}).updateId,null);assert.equal(host({channel:'preview'}).channel,'preview');
 assert.deepEqual(host({enabled:false}),{});assert.deepEqual(host({platform:{OS:'web'}}),{});
 const source=fs.readFileSync(path.join(root,'src/account/updateMetadata.native.ts'),'utf8');assert(!/reloadAsync|fetchUpdateAsync|checkForUpdateAsync/.test(source),'metadata cannot fetch/reload a game');
 console.log('PASS OTA: SDK-matched module, fingerprint, channels, zero launch wait, default recovery, native-only launch metadata, no reload path');
})().catch(e=>{console.error(e);process.exitCode=1});
