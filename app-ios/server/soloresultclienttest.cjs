const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild'),fs=require('node:fs');
const root=path.join(__dirname,'..');
(async()=>{
 const build=await esbuild.build({stdin:{contents:`export * from './src/engine/sprintFieldStore';export * from './src/engine/sprintHistoryStore';export * from './src/engine/soloResult';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'storage',setup(b){b.onResolve({filter:/^@react-native-async-storage\/async-storage$/},()=>({path:'storage',namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:`export default {getItem:async(k)=>{if(__broken)throw Error('offline');return __data.get(k)??null;},setItem:async(k,v)=>{if(__broken)throw Error('offline');__data.set(k,v);}};`}));}}]});
 for(const broken of [false,true]) {
 const data=new Map(),sandbox={module:{exports:{}},require,console,__broken:broken,__data:data};vm.runInNewContext(build.outputFiles[0].text,sandbox);const f=sandbox.module.exports;
 for(const [mode,rules] of [['blitz','b8'],['zen','t4']]){
  const recalled=await f.recallField(rules,0,'a');assert.equal(recalled.fieldSource,'bundle');assert.ok(recalled.field.total>0);assert.equal(recalled.field.mode,mode);
  const h=await f.loadSprintHistory('a',f.resultScope(mode));assert.equal(h.plays,0);
 }
 const fresh={mode:'blitz',version:'b8',tier:0,total:1,at:1,exact:[200]};f.rememberField(fresh,'a');assert.equal((await f.recallField('b8',0,'a')).field.total,1);assert.equal((await f.recallField('b8',0,'b')).fieldSource,'bundle','different accounts cannot reuse a self-excluded field');
 f.saveSprintHistory('a',{plays:2,last:{0:100},stale:{0:2}},0,80,false,'zen:t4');
 f.saveSprintHistory('a',{plays:0,last:{},stale:{}},0,500,true,'blitz:b8',4);
 if(!broken){const tower=await f.loadSprintHistory('a','zen:t4');assert.equal(tower.plays,3);assert.equal(tower.last[0],80);assert.equal(tower.stale[0],3);assert.equal((await f.loadSprintHistory('a','blitz:b8')).bestTitle,4);assert.equal((await f.loadSprintHistory('b','zen:t4')).plays,0);assert.equal((await f.loadSprintHistory('a','zen:t3')).plays,0);assert.equal((await f.loadSprintHistory('a')).plays,0);}
 }
 const app=fs.readFileSync(path.join(root,'App.tsx'),'utf8');const start=app.slice(app.indexOf('const play ='),app.indexOf('const finish ='));const result=app.slice(app.indexOf('    let solo:'),app.indexOf('    const fresh ='));
 assert.match(start,/loadSprintHistory/);assert.match(start,/recallField/);assert.ok(!/\bawait\b|\bapi[<(]/.test(result),'new result insight has no network or async wait');
 console.log('PASS solo result client: bundled/cache offline distribution, owner/mode/rules history and title isolation, broken storage, pre-countdown reads, no result await/network');
})().catch(e=>{console.error(e);process.exitCode=1;});
