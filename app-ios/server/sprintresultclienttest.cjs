const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
async function fixture({raw=null,broken=false}={}){
 const result=await esbuild.build({stdin:{contents:`export * from './src/engine/sprintFieldStore';export * from './src/engine/sprintField';export * from './src/engine/sprintResult';export * from './src/i18n/core';export {sublineFor} from './src/share/shareCard';export {makeChallenge,challengeUrl,readChallenge} from './src/engine/challenge';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'store',setup(b){b.onResolve({filter:/nativeResultImage$/},()=>({path:'native-share',namespace:'share-stub'}));b.onLoad({filter:/.*/,namespace:'share-stub'},()=>({contents:'export const shareNativeResultImage=async()=>"shared";'}));
 b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'mock'}));
 b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'web'},Share={};`:`export default {getItem:async()=>{if(__broken)throw Error('storage');return __raw;},setItem:async()=>{}};`}));
 }}]});
 const sandbox={module:{exports:{}},require,console,process,__raw:raw,__broken:broken};vm.runInNewContext(result.outputFiles[0].text,sandbox);return sandbox.module.exports;
}
(async()=>{
 const bundled=JSON.parse(fs.readFileSync(path.join(root,'src/engine/sprintFieldSnapshot.json'),'utf8'));
 assert(fs.statSync(path.join(root,'src/engine/sprintFieldSnapshot.json')).size<20000);assert(!JSON.stringify(bundled).match(/u:|g:/));
 for(const options of [{},{raw:'broken-json'},{broken:true}]){
  const f=await fixture(options);
  for(const field of bundled){const recalled=await f.recallField(field.version,field.tier);assert.equal(recalled.fieldSource,'bundle');assert.equal(recalled.field.total,field.total);if(field.total)assert.notEqual(f.positionFor(recalled.field,field.tier,120000).kind,'first');}
  assert.equal((await f.recallField('wrong-version',1)).fieldSource,'none');
 }
 const cached={version:'sprint-mastery-v3',tier:2,total:1,at:123,exact:[50000]};
 const f=await fixture({raw:JSON.stringify(cached)});assert.equal((await f.recallField(cached.version,2)).fieldSource,'cache');
 const fresh={...cached,total:2,exact:[40000,50000]};f.rememberField(fresh);assert.equal((await f.recallField(cached.version,2)).field.total,2);
 f.setTranslationLanguage('en');
 assert.equal(f.t('Khởi đầu khiêm tốn.'),'A humble start.');assert.equal(f.t('tiến bộ ngược à?'),'progress in reverse?');
 assert.equal(f.positionLine({kind:'fastest',tier:5,total:20}),'Chưa ai ở Bậc 5 nhanh hơn bạn.');assert.equal(f.t(f.positionLine({kind:'fastest',tier:5,total:20})),'No one in Tier 5 is faster than you.');
 for(const tier of [1,2,3,4,5])assert.equal(f.sublineFor('sprint',tier),`Sprint · Tier ${tier}`);
 // Display tracking follows the actual result rules; no field needed for other layouts.
 const r={mode:'sprint',rules:'s7',seed:1,durationMs:82500,score:0,correct:20,wrong:0,skipped:0,penalty:0,bestCombo:20,maxLevel:1,log:[],sprintTier:3,masteryVersion:'sprint-mastery-v3'};
 const insight=f.buildSprintInsight(r,{position:{kind:'count',tier:3,total:12,faster:9,slower:3},history:{plays:0,last:{},stale:{}},bestTitle:null,record:{isNew:true,previous:null},hadMastery:false});
 const measure=f.sprintResultMeasure(r,{...insight,fieldSource:'bundle',fieldAgeMs:123,insightMs:1.25});
 assert.equal(measure.positionKind,'count');assert.equal(measure.faster,9);assert.equal(measure.fieldTotal,12);assert.equal(measure.fieldSource,'bundle');assert.equal(measure.roastId,'first_low');assert.equal(measure.insightMs,1.25);
 // Sharing higher tiers doesn't encode or unlock a tier in the challenge protocol.
 const challenge=f.makeChallenge(r,'QA',3);assert.equal(challenge.sprintTier,undefined);assert.equal(challenge.masteryVersion,undefined);
 console.log('PASS sprint result client: bundle/cache/storage failure/version, EN, tier cards, tracking and challenge isolation');
})().catch(e=>{console.error(e);process.exitCode=1;});
