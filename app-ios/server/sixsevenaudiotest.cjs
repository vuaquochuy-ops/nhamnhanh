const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({entryPoints:[root+'/src/audio/sixSeven.ts'],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'audio',setup(b){
  b.onResolve({filter:/^\.\/(sounds|music)$/},a=>({path:a.path,namespace:'mock'}));
  b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:a.path==='./sounds'?`export const isSoundOn=()=>__ctx.on;export const loadWebBuffer=(key,asset)=>{__ctx.loads++;return __ctx.pending};export const playLoadedWebSound=(key,options)=>__ctx.plays.push({key,options});`:`export const duckMusic=ms=>__ctx.ducks.push(ms);`}));
  b.onLoad({filter:/\.mp3$/},()=>({loader:'js',contents:`module.exports='approved-f.mp3'`}));
 }}]});
 let resolve;const ctx={on:true,loads:0,plays:[],ducks:[],pending:new Promise(r=>resolve=r)};
 const sandbox={module:{exports:{}},exports:null,__ctx:ctx};sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);const a=sandbox.module.exports;
 assert.equal(ctx.loads,0,'no eager asset download on import');a.playSixSevenSound(false);assert.equal(ctx.plays.length,0,'not-ready sound never waits');
 const preparing=a.prepareSixSevenSound();a.prepareSixSevenSound();assert.equal(ctx.loads,1);a.playSixSevenSound(false);assert.equal(ctx.plays.length,0);
 resolve({});await preparing;a.playSixSevenSound(true);assert.equal(ctx.plays.length,0,'combo milestone has priority');ctx.on=false;a.playSixSevenSound(false);assert.equal(ctx.plays.length,0,'sound switch respected');ctx.on=true;a.playSixSevenSound(false);assert.equal(ctx.plays.length,1);assert.equal(ctx.plays[0].key,'six-seven-f');assert.equal(ctx.ducks[0],1500);
 assert(require('node:fs').statSync(root+'/assets/sounds/six-seven-f.mp3').size<40000);
 console.log('PASS F audio: lazy decode, cached prepare, not-ready skip, mute, combo priority, duck, asset <40KB');
})().catch(e=>{console.error(e);process.exitCode=1});
