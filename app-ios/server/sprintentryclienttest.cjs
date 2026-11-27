const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.join(__dirname,'..'),app=fs.readFileSync(path.join(root,'App.tsx'),'utf8'),tree=ts.createSourceFile('App.tsx',app,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let playSource,gameJSX,entryEffect,masteryEffect;
function visit(n){
 if(ts.isVariableDeclaration(n)&&n.name.getText(tree)==='play'&&n.initializer&&ts.isArrowFunction(n.initializer))playSource=n.initializer.getText(tree);
 if(ts.isJsxSelfClosingElement(n)&&n.tagName.getText(tree)==='GameScreen')gameJSX=n.getText(tree);
 if(ts.isCallExpression(n)&&n.expression.getText(tree)==='useEffect'&&n.arguments[0]?.getText(tree).includes('entryStarted.current'))entryEffect=n.arguments[0].getText(tree);
 if(ts.isCallExpression(n)&&n.expression.getText(tree)==='useEffect'&&n.arguments[0]?.getText(tree).includes('void loadMastery('))masteryEffect=n.arguments[0].getText(tree);
 ts.forEachChild(n,visit);
}visit(tree);assert(playSource&&gameJSX&&entryEffect);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React}}).outputText;
const gameText=fs.readFileSync(path.join(root,'src/screens/GameScreen.tsx'),'utf8'),gameTree=ts.createSourceFile('GameScreen.tsx',gameText,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const component=gameTree.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='GameScreen');assert(component);
function harness(origin='entry',{offline=false,tier=3,cancel=false}={}){
 const screens=[],intents=[],requests=[],storage=[],notices=[];
 const state={tier,passes:1,completed:false,verified:true,best:{}};
 const ticket={id:'a'.repeat(32),seed:42,rules:'s7',ranked:true,userId:null,sprintTier:tier,masteryVersion:'sprint-mastery-v3',mastery:state};
 const ctx={native:false,pregameAd:async()=>{},suspendMusic(){},resumeMusic(){},useAndroidBackAction(){},appOwner:{current:{id:null,epoch:0}},shownMastery:{tier:2,passes:0,completed:false},emptyMastery:()=>({tier:1,passes:0,completed:false}),trackPractice(){},setMasteryOwner(){},setMasteryLoaded(){},Platform:{OS:'web'},recallField:async()=>({field:null,fieldSource:'none'}),loadSprintHistory:async()=>({plays:0,last:{},stale:{}}),resultScope:mode=>mode,trainingLibraryEnabled:false,rememberField(){},peekPracticeTransfer:()=>undefined,linkPracticePlay(){},practiceEvent(){},cancelHistoryRequests:()=>{requests.push({p:'cancel-history'});},Date,console,starting:false,screenRef:{current:{name:origin}},account:{user:null,records:[]},mastery:{tier:2,passes:0,completed:false},MASTERY_VERSION:'sprint-mastery-v3',RULESET:{sprint:'s7'},setStarting(){},setNotice:v=>notices.push(v),setPlayIntent:(...args)=>intents.push(args),setLastMode(){},setMastery(){},setScreen:v=>screens.push(v),getBest:async()=>null,cacheMastery:async(...args)=>storage.push(args),api:async(p,b)=>{requests.push({p,b});if(cancel)ctx.screenRef.current={name:'menu'};if(offline)throw Error('offline');return ticket;},GamePlay:'GamePlay',RulesGate:'RulesGate',finish(){}};
 ctx.React={createElement:(type,props,...children)=>typeof type==='function'?type({...props,children}):{type,props,children}};
 vm.createContext(ctx);ctx.GameScreen=vm.runInContext(transpile('('+component.getText(gameTree).replace(/^export\s+/, '')+')'),ctx);
 const play=vm.runInContext(transpile('('+playSource+')'),ctx);
 const render=screen=>{ctx.screen=screen;vm.runInContext(transpile('var rendered=('+gameJSX+');'),ctx);return ctx.rendered;};
 return {play,render,ctx,screens,intents,requests,storage,notices};
}
(async()=>{
 for(const tier of [1,3,5]){
  const h=harness('entry',{tier});await h.play('sprint');const game=h.screens.at(-1);
  assert.equal(game.name,'game');assert.equal(game.mastery.tier,tier);assert.equal(game.mastery.ticket,'a'.repeat(32));assert.equal(game.mastery.verified,true);
  assert.equal(h.render(game).type,'GamePlay','Link phải bỏ cả RulesGate, không chỉ màn bậc.');
  assert.equal(h.intents[0][2],'automatic');assert.equal(h.requests[0].p,'cancel-history','background history is stopped before requesting the game ticket');assert.equal(h.requests[1].b.masteryVersion,'sprint-mastery-v3');assert.equal(h.storage.length,1);
 }
 const manual=harness('menu');await manual.play('sprint');assert.equal(manual.screens[0].name,'game');assert.equal(manual.render(manual.screens[0]).type,'GamePlay');assert.equal(manual.intents[0][2],'manual');
 const restart=harness('game');await restart.play('sprint',null,true);assert.equal(restart.screens[0].name,'game');assert.equal(restart.render(restart.screens[0]).type,'GamePlay');assert.equal(restart.intents[0][2],'restart');
 const challenge=harness('challenge');await challenge.play('sprint',{seed:42});assert.equal(challenge.render(challenge.screens[0]).type,'GamePlay');
 for(const mode of ['blitz','zen']){const h=harness('menu');h.ctx.RULESET[mode]=mode==='blitz'?'b8':'t4';h.ctx.api=async()=>({seed:42,rules:h.ctx.RULESET[mode],ranked:true,userId:null});await h.play(mode);assert.equal(h.screens[0].name,'game');assert.equal(h.screens[0].resultContext.history.plays,0,'Score-mode context is prepared before play');assert.equal(h.render(h.screens[0]).type,'GamePlay');}
 const offline=harness('entry',{offline:true});await offline.play('sprint');assert.equal(offline.screens[0].name,'game');assert.equal(offline.render(offline.screens[0]).type,'GamePlay');assert.equal(offline.screens[0].mastery.verified,false);assert(offline.notices.some(text=>text.includes('máy chủ')));assert(!offline.notices.some(text=>text.includes('Bạn đang chơi không có mạng')));
 const cancel=harness('entry',{cancel:true});await cancel.play('sprint');assert.equal(cancel.screens.length,0,'Rời entry trong lúc xin ticket không được mở game muộn.');
 let calls=0;const entry={screen:{name:'entry',mode:'sprint'},entryStarted:{current:false},play:()=>{calls++;}};
 const effect=vm.runInNewContext(transpile('('+entryEffect+')'),entry);effect();effect();assert.equal(calls,1);entry.screen={name:'menu'};entry.entryStarted.current=false;effect();assert.equal(calls,1);
 // The actual startup effect must not fetch under a provisional guest owner.
 const masteryCalls=[],applied=[];const ownerCtx={Platform:{OS:'web'},document:{hidden:false,addEventListener(){},removeEventListener(){}},window:{addEventListener(){},removeEventListener(){}},setMasteryOwner(){},account:{user:null,sessionState:'checking'},emptyMastery:()=>({tier:1}),setMastery:s=>applied.push(s),setMasteryLoaded(){},loadMastery:(owner,isCurrent)=>new Promise(resolve=>masteryCalls.push({owner,isCurrent,resolve}))};
 const loadEffect=vm.runInNewContext(transpile('('+masteryEffect+')'),ownerCtx);let cleanup=loadEffect();assert.equal(masteryCalls.length,0);cleanup?.();
 ownerCtx.account={user:{id:'a'},sessionState:'ready'};cleanup=loadEffect();assert.equal(masteryCalls[0].owner,'a');assert(masteryCalls[0].isCurrent());cleanup?.();assert(!masteryCalls[0].isCurrent(),'Owner change prevents stale cache writes');
 ownerCtx.account={user:{id:'b'},sessionState:'ready'};loadEffect();masteryCalls[0].resolve({tier:5});await Promise.resolve();assert.equal(applied.length,0,'Late former-account mastery is ignored');masteryCalls[1].resolve({tier:2});await Promise.resolve();assert.equal(applied.at(-1).tier,2);
 console.log('✓ Link Sprint → ticket đúng bậc → GamePlay trực tiếp; menu vào game trực tiếp, restart/offline/challenge và entry một lần.');
})().catch(e=>{console.error(e);process.exitCode=1;});
