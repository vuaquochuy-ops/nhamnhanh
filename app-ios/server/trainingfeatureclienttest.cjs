const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..');let checks=0;
 for(const os of ['web','ios','android'])for(const env of ['production','staging'])for(const flag of ['0','1']){
  const built=await esbuild.build({entryPoints:[path.join(root,'src/training/featureFlag.ts')],bundle:true,platform:'node',format:'cjs',write:false,define:{'process.env.EXPO_PUBLIC_APP_ENV':JSON.stringify(env),'process.env.EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED':JSON.stringify(flag)},plugins:[{name:'platform',setup(b){b.onResolve({filter:/^react-native$/},()=>({path:'platform',namespace:'qa'}));b.onLoad({filter:/.*/,namespace:'qa'},()=>({contents:`export const Platform={OS:${JSON.stringify(os)}}`,loader:'js'}))}}]});
  const module={exports:{}};vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports});assert.equal(module.exports.trainingLibraryEnabled,os!=='web'||env==='staging'||flag==='1');checks++;
 }
 // Both the aggregate and per-question capture must use the same web flag.
 const game=fs.readFileSync(path.join(root,'src/engine/useGame.ts'),'utf8'),app=fs.readFileSync(path.join(root,'App.tsx'),'utf8');
 assert.match(game,/trainingLibraryEnabled\?\{trainingQuestionTiming:log\.current\.map/);assert.ok(!game.includes("process.env.EXPO_PUBLIC_APP_ENV==='staging'"));assert.match(app,/result.trainingTimingValid=!!review\?\.rows.length/);checks++;
 console.log(JSON.stringify({status:'PASS',checks,scope:'web production capture enabled; native unchanged; staging supported'}));
})().catch(e=>{console.error(e);process.exitCode=1});
