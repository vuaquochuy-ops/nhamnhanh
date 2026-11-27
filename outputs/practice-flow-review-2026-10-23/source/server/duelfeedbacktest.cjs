const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
const repo=path.join(__dirname,'..'),ctx={calls:[]};
const result=await esbuild.build({stdin:{contents:"export * from './src/audio/duel';export * from './src/audio/feedback';",resolveDir:repo,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[require('./localizationLegacyMock.cjs'),{name:'audio-trace',setup(b){
 b.onResolve({filter:/^\.\/(sounds|music|haptics)$/},a=>({path:a.path,namespace:'trace'}));
 b.onLoad({filter:/.*/,namespace:'trace'},a=>({loader:'js',contents:a.path==='./sounds'?`export const play=(...a)=>__ctx.calls.push(['play',...a]),playCorrect=(...a)=>__ctx.calls.push(['correct',...a]),isSoundOn=()=>true;`:a.path==='./music'?`export const duckMusic=(...a)=>__ctx.calls.push(['duck',...a]),setMusicIntensity=(...a)=>__ctx.calls.push(['music',...a]);`:`export const haptic=(...a)=>__ctx.calls.push(['haptic',...a]);`}));
 }}]});
const box={module:{exports:{}},exports:null,__ctx:ctx};box.exports=box.module.exports;vm.runInNewContext(result.outputFiles[0].text,box);const api=box.module.exports;
const trace=fn=>{ctx.calls=[];fn();return JSON.stringify(ctx.calls)};
for(let combo=1;combo<=40;combo++){
 const o={ok:true,combo,prevCombo:combo-1,milestone:combo%5===0};
 assert.equal(trace(()=>api.duelAnswer(o)),trace(()=>api.answerFeedback(o)),`Âm/nhạc/rung câu ${combo} phải giữ bộ gốc`);
 if(o.milestone){api.duelImpact('shot',combo);api.duelImpact('heal',combo);assert.equal(ctx.calls.filter(c=>c[0]==='play'&&c[1]!=='combo').length,0,'Mốc chỉ có tiếng thưởng combo.wav');}
}
for(const reason of ['wrong','skip'])for(const prevCombo of [0,4,5,15,30])assert.equal(trace(()=>api.duelAnswer({ok:false,combo:0,prevCombo,milestone:false},reason)),trace(()=>api.failureFeedback(prevCombo,reason)));
trace(()=>api.duelImpact('shot',16));assert(ctx.calls.some(c=>c[0]==='play'&&c[1]==='duelShot4'&&c[2].volume<.55));
console.log('PASS: 40 câu/combo, sai/bỏ và đứt chuỗi giữ nguyên âm/rate/volume/nhạc/rung gốc; không chồng bắn/hồi ở mốc thưởng.');
})().catch(e=>{console.error(e);process.exitCode=1});
