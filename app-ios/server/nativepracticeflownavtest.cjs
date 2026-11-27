const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../App.tsx'),'utf8'),tree=ts.createSourceFile('App.tsx',source,99,true,4),selected={};
function visit(n){if(ts.isVariableDeclaration(n)&&['openPractice','play','finish'].includes(n.name.getText(tree)))selected[n.name.getText(tree)]=n.initializer.getText(tree);if(ts.isFunctionDeclaration(n)&&n.name?.text==='mapResult')selected.mapResult=n.getText(tree);ts.forEachChild(n,visit)}visit(tree);
const js=s=>ts.transpileModule(s,{compilerOptions:{target:99,module:1}}).outputText;
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
function fixture(mode='sprint'){
 let resolve;const pending=new Promise(r=>resolve=r),owner='owner-a',epoch=0,events=[];
 const game={name:'game',mode,key:1,owner,ownerEpoch:epoch,ticket:{id:'ticket',ranked:true},challenge:null};
 const c={native:false,noteSoloCompleted(){},pregameAd:async()=>{},suspendMusic(){},resumeMusic(){},recordSoloCompletion:async()=>{},performance,buildScoreInsight:()=>undefined,recordSoloCompletion:async()=>{},cancelHistoryRequests(){},rememberField(){},recallField:async()=>({field:null,fieldSource:"none"}),loadSprintHistory:async()=>({plays:0,last:{},stale:{}}),resultScope:m=>m,invalidateHistory(){},Date,Math,console,screenRef:{current:game},appOwner:{current:{id:owner,epoch}},account:{user:{id:owner},records:[],queuedRuns:[],save:()=>pending},lastMode:'blitz',starting:false,Platform:{OS:'ios'},RULESET:{sprint:'s7',blitz:'b4',zen:'t4'},MASTERY_VERSION:'sprint-mastery-v3',shownMastery:{tier:1,passes:0,completed:false,verified:true},mastery:{tier:1},emptyMastery:()=>({tier:1}),templeRecord:{current:null},setNotice(){},setStarting(){},setLastMode(){},setMastery(){},setMasteryOwner(){},setMasteryLoaded(){},cacheMastery:async()=>{},practiceVisit:()=> 'a'.repeat(32),currentResultPlay:()=> 'b'.repeat(32),reviewFor:()=>({rows:[{ms:100}]}),submitRun:async()=>({isNew:false,previous:10}),applyLocalRun:async()=>null,newTempleRecord:()=>null,trackEngagement(){},getBest:async()=>null,setPlayIntent:(...a)=>events.push(['intent',...a]),linkPracticePlay:(...a)=>events.push(['link',...a]),trackPractice:(...a)=>events.push(['practice',...a]),api:async()=>({id:'next-ticket',seed:42,rules:c.RULESET[mode],ranked:true,userId:owner,...(mode==='sprint'?{masteryVersion:'sprint-mastery-v3',sprintTier:1,mastery:{tier:1,verified:true,passes:0,completed:false}}:{})})};
 c.setScreen=next=>{c.screenRef.current=typeof next==='function'?next(c.screenRef.current):next};
 vm.createContext(c);vm.runInContext(js(selected.mapResult),c);for(const name of ['openPractice','play','finish'])c[name]=vm.runInContext(js('('+selected[name]+')'),c);
 return {c,game,resolve,events};
}
(async()=>{
 for(const mode of ['sprint','blitz','zen']){
  const h=fixture(mode),result={mode,seed:42,correct:20,score:100,durationMs:2000,sprintTier:1};
  const finish=h.c.finish(result,null,h.game);await settle();assert.equal(h.c.screenRef.current.name,'result');assert.equal(result.trainingTimingValid,true);
  h.c.openPractice();let s=h.c.screenRef.current;assert.equal(s.name,'practice');assert.equal(s.entry.owner,'owner-a');assert.equal(s.entry.mode,mode);assert.equal(s.entry.source,'result');assert.equal(s.returnTo.saved.status,'pending');
  h.resolve({status:'account',ranked:true,rating:{value:10}});await finish;s=h.c.screenRef.current;assert.equal(s.name,'practice');assert.equal(s.returnTo.saved.status,'account','late game save updates the retained result');
  await h.c.play(mode,null,false,{id:'c'.repeat(32),visit:s.entry.visit,completed:1});s=h.c.screenRef.current;assert.equal(s.name,'game');assert.equal(s.mode,mode);assert.equal(s.owner,'owner-a');assert(h.events.some(e=>e[0]==='link'));assert(h.events.some(e=>e[0]==='practice'&&e[1].action==='return_start'));
 }
 const old=fixture();old.c.appOwner.current={id:'owner-b',epoch:1};await old.c.finish({mode:'sprint'},null,old.game);assert.equal(old.c.screenRef.current.name,'game','stale owner finish cannot create a result');
 const menu=fixture('zen');menu.c.screenRef.current={name:'menu'};menu.c.openPractice();assert.equal(menu.c.screenRef.current.entry.source,'menu');assert.equal(menu.c.screenRef.current.returnTo,undefined);
 console.log('PASS actual App navigation functions: three modes game→result→practice→game, retained result receives delayed save, same owner/target, tracking link, stale finish rejection and menu entry.');
})().catch(e=>{console.error(e);process.exitCode=1});
