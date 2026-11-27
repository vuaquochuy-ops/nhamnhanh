const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const hub=path.resolve(__dirname,'../..'),repo='/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/app-prompt-production-20261114';
const site=process.env.QA_SITE||'http://127.0.0.1:39217';
const prefix='production';
const qa='/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/qa-test-identities.txt';
const recorded=new Set();
function record(id,label){if(!/^[a-f0-9]{32}$/.test(id)||recorded.has(id))return;recorded.add(id);fs.appendFileSync(qa,'\n# 14/11 production UAT rerun qa-rooms '+label+'\n'+id+'\n');}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,timeout=20000){
 const until=Date.now()+timeout;
 while(Date.now()<until){const value=await fn();if(value)return value;await sleep(80);}
 throw Error('Timeout '+label);
}
async function player(browser,name){
 const id=crypto.randomBytes(16).toString('hex');record(id,name);
 const context=await browser.newContext({...devices['iPhone 13'],locale:'vi-VN'});
 await context.addInitScript(({id,name})=>{
  
  if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',id);
  localStorage.setItem('profile:name',name);
 },{id,name});
 await context.route('https://apps.apple.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'App Store destination intercepted for UAT'}));
 const page=await context.newPage();
 const appEvents=[];page.on('request',r=>{if(r.url().includes('/research/events'))try{appEvents.push(...r.postDataJSON().events.filter(e=>e.type==='homescreen_flow').map(e=>e.data));}catch{}});
 const p={context,page,name,appEvents,frames:[],sent:[],errors:[],id:null,group:null,room:null,ws:null};
 page.on('pageerror',e=>p.errors.push(e.message));
 page.on('websocket',ws=>{
  p.ws=ws;
  ws.on('framereceived',event=>{
   let m;try{m=JSON.parse(String(event.payload));}catch{return;}
   p.frames.push(m);
   if(m.t==='hello_ack'||m.t==='g_identity'){p.id=m.id;record(m.id,name+' room identity');}
   if(m.t==='g_state')p.group=m;
   if(m.t==='room')p.room=m;
  });
  ws.on('framesent',event=>{try{p.sent.push(JSON.parse(String(event.payload)));}catch{}});
 });
 return p;
}
const button=(p,name)=>p.page.getByRole('button',{name,exact:true}).first();
async function enterDigits(p,value){
 for(const digit of String(value))await button(p,digit).click({timeout:12000});
}
async function versus(browser){
 const {createRun,applyAnswer}=await import(pathToFileURL(path.join(repo,'src/engine/run.ts')));
 const a=await player(browser,'QA VS A'),b=await player(browser,'QA VS B');
 try{
  await a.page.goto(site+'/',{waitUntil:'domcontentloaded'});
  await a.page.getByRole('button',{name:/^Đấu 1v1/}).click();
  await a.page.getByPlaceholder('Ví dụ: Huy',{exact:true}).fill(a.name);
  await button(a,'Tạo phòng mới').click();
  const room=await wait(()=>a.room,'create versus room');
  await b.page.goto(site+'/vs/'+room.code,{waitUntil:'domcontentloaded'});

  await wait(()=>a.room?.players.length===2&&b.room?.players.length===2,'two versus members');
  assert.equal(b.room.code,room.code);
  console.log('PASS 1v1 tạo phòng bằng UI, link mời vào đúng hai người');
  await button(a,'Sẵn sàng').click();
  await button(b,'Sẵn sàng').click();
  const start=await wait(()=>a.frames.find(m=>m.t==='start'),'versus start');
  await wait(()=>b.frames.find(m=>m.t==='start'),'peer versus start');
  const runA=createRun(start.seed,'versus',1,undefined,start.rules);
  const runB=createRun(start.seed,'versus',1,undefined,start.rules);
  const answer=async(p,run)=>{
   const before=p.sent.filter(m=>m.t==='answer').length;
   await enterDigits(p,run.question.answer);
   await wait(()=>p.sent.filter(m=>m.t==='answer').length>before,'versus UI submit');
   const sent=p.sent.filter(m=>m.t==='answer').at(-1);
   assert.equal(sent.questionText,run.question.text);
   const ack=await wait(()=>p.frames.find(m=>m.t==='answer_ack'&&m.seq===sent.seq),'versus ack');
   assert(ack.accepted,'Server must accept UI answer');
   applyAnswer(run,String(run.question.answer),500);
   await wait(()=>p.frames.find(m=>m.t==='end')||p.frames.slice().reverse().find(m=>m.t==='state'&&m.players.some(x=>x.id===p.id&&x.correct>=run.correct)),'settled versus progress');
  };
  for(let i=0;i<2;i++)await Promise.all([answer(a,runA),answer(b,runB)]);
  for(let i=0;i<45&&!a.frames.some(m=>m.t==='end');i++){const live=a.frames.filter(m=>m.t==='state').at(-1)?.players.find(p=>p.id===a.id);if(live&&live.remaining<=0)break;await answer(a,runA);}
  const endA=await wait(()=>a.frames.find(m=>m.t==='end'),'versus final result');
  const endB=await wait(()=>b.frames.find(m=>m.t==='end'),'peer versus final result');
  assert.equal(endA.cause,'finish');
  assert.equal(endB.winner,endA.winner);
  assert.equal(endA.winner,a.id);
  assert(endA.stats.find(p=>p.id===a.id).correct>=20);assert.equal(endA.history.players.find(p=>p.id===a.id).wins,1);
  await a.page.getByText('Cả nhóm lên app xịn',{exact:true}).waitFor({timeout:15000});
  await b.page.getByText('Cả nhóm lên app xịn',{exact:true}).waitFor({timeout:15000});
  await wait(()=>a.appEvents.some(e=>e.action==='app_prompt_shown')&&b.appEvents.some(e=>e.action==='app_prompt_shown'),'app prompt tracking');
  assert.equal(b.appEvents.find(e=>e.action==='app_prompt_shown').caseCode,'A4');
  await a.page.getByText('Phòng này vẫn chơi tiếp được trên web.',{exact:true}).waitFor();
  await a.page.screenshot({path:path.join(__dirname,prefix+'-result-'+(a.group?'group':'versus')+'.png'),fullPage:false});
  await b.page.screenshot({path:path.join(__dirname,prefix+'-invite-result-'+(b.group?'group':'versus')+'.png'),fullPage:false});
  const source=a.group?'group':'versus';
  await button(a,'Tải app miễn phí').click();await a.page.waitForURL(/apps.apple.com/);
  assert.equal(new URL(a.page.url()).searchParams.get('ct'),'web_'+source);
  await button(b,'Để sau').click();
  await a.page.goto(site+(source==='group'?'/?group=':'/vs/')+room.code,{waitUntil:'networkidle'});
  await button(a,'Rời phòng').waitFor();assert.equal(await a.page.getByText('Cả nhóm lên app xịn',{exact:true}).count(),0);
  console.log('PASS App Store web_'+source+'; quay lại web vẫn có phòng và cooldown chặn popup');
  await a.page.screenshot({path:path.join(__dirname,'store-return-'+(a.group?'group':'versus')+'.png')});
  fs.writeFileSync(path.join(__dirname,'store-events-'+(a.group?'group':'versus')+'.json'),JSON.stringify([a.appEvents,b.appEvents],null,2)+'\n');
  console.log('PASS group/versus popup after the first completed game');
  await button(a,'Rời phòng').waitFor({timeout:15000});
  await button(b,'Rời phòng').waitFor({timeout:15000});
  assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);
  console.log('PASS 1v1 hai máy có nhập, hoàn tất bằng giải đủ câu, hai phía cùng kết quả thắng/thua và nút Rời phòng');
  await button(a,'Rời phòng').click();
  await button(b,'Rời phòng').click();
 }catch(e){
  await a.page.screenshot({path:path.join(__dirname,'versus-error-a.png'),fullPage:false});
  await b.page.screenshot({path:path.join(__dirname,'versus-error-b.png'),fullPage:false});
  console.log('Versus visible buttons',await a.page.getByRole('button').allTextContents(),await b.page.getByRole('button').allTextContents());
  throw e;
 }finally{await a.context.close();await b.context.close();}
}
async function group(browser){
 const a=await player(browser,'QA GR A'),b=await player(browser,'QA GR B');
 try{
  await a.page.goto(site+'/',{waitUntil:'domcontentloaded'});
  await a.page.getByRole('button',{name:/^Đua nhóm/}).click();
  await a.page.getByRole('textbox',{name:'Tên người chơi',exact:true}).fill(a.name);
  await button(a,'Tạo phòng · Rủ bạn vào').click();
  const room=await wait(()=>a.group,'create group');
  await b.page.goto(site+'/?group='+room.code,{waitUntil:'domcontentloaded'});
  await b.page.waitForURL(url=>url.searchParams.get('group')===room.code,{timeout:20000,waitUntil:'domcontentloaded'});
  await wait(()=>a.group?.members.length===2&&b.group?.members.length===2,'two group members');
  assert.equal(b.group.code,room.code);
  console.log('PASS Đua nhóm tạo phòng bằng UI, link mời vào đúng hai người');
  await button(a,'Sẵn sàng đấu').click();
  await button(b,'Sẵn sàng đấu').click();
  await wait(()=>a.group?.status==='playing'&&b.group?.status==='playing','group playing');
  const started=a.group.startAt;
  await sleep(Math.max(0,started-Date.now())+150);
  async function play(p,delay){
   for(let i=0;i<75;i++){
    if(p.group?.status==='ended')return;
    const racer=p.group?.racers.find(r=>r.id===p.id);
    if(!racer||racer.hearts<=0||racer.finishedAt!==null){await sleep(100);continue;}
    await sleep(Math.max(delay,racer.recoveryUntil-Date.now()+25));
    if(p.group?.status!=='playing')return;
    const current=p.group.racers.find(r=>r.id===p.id);
    const qid=current.questionId,input=current.inputSeq;
    await enterDigits(p,current.question.answer);
    await wait(()=>p.group?.status==='ended'||p.group?.racers.find(r=>r.id===p.id)?.inputSeq>input,'group accepted input',12000);
    const after=p.group.racers.find(r=>r.id===p.id);
    if(after.inputSeq>input)assert.notEqual(after.feedback,'wrong');
   }
   throw Error('Too many group questions');
  }
  await Promise.all([play(a,60),play(b,180)]);
  const endA=await wait(()=>a.group?.status==='ended'&&a.group,'group final',20000);
  const endB=await wait(()=>b.group?.status==='ended'&&b.group,'peer group final',20000);
  assert.equal(endA.reason,'finish');
  assert.equal(endA.session.last.id,endB.session.last.id);
  assert.equal(endA.session.rounds,1);
  assert(endA.racers.some(r=>r.correct>=30));
  assert(endA.session.last.players.every(p=>!p.left));
  await a.page.getByText('Cả nhóm lên app xịn',{exact:true}).waitFor({timeout:15000});
  await b.page.getByText('Cả nhóm lên app xịn',{exact:true}).waitFor({timeout:15000});
  await wait(()=>a.appEvents.some(e=>e.action==='app_prompt_shown')&&b.appEvents.some(e=>e.action==='app_prompt_shown'),'app prompt tracking');
  assert.equal(b.appEvents.find(e=>e.action==='app_prompt_shown').caseCode,'A4');
  await a.page.getByText('Phòng này vẫn chơi tiếp được trên web.',{exact:true}).waitFor();
  await a.page.screenshot({path:path.join(__dirname,prefix+'-result-'+(a.group?'group':'versus')+'.png'),fullPage:false});
  await b.page.screenshot({path:path.join(__dirname,prefix+'-invite-result-'+(b.group?'group':'versus')+'.png'),fullPage:false});
  const source=a.group?'group':'versus';
  await button(a,'Tải app miễn phí').click();await a.page.waitForURL(/apps.apple.com/);
  assert.equal(new URL(a.page.url()).searchParams.get('ct'),'web_'+source);
  await button(b,'Để sau').click();
  await a.page.goto(site+(source==='group'?'/?group=':'/vs/')+room.code,{waitUntil:'networkidle'});
  await button(a,'Rời phòng').waitFor();assert.equal(await a.page.getByText('Cả nhóm lên app xịn',{exact:true}).count(),0);
  console.log('PASS App Store web_'+source+'; quay lại web vẫn có phòng và cooldown chặn popup');
  await a.page.screenshot({path:path.join(__dirname,'store-return-'+(a.group?'group':'versus')+'.png')});
  fs.writeFileSync(path.join(__dirname,'store-events-'+(a.group?'group':'versus')+'.json'),JSON.stringify([a.appEvents,b.appEvents],null,2)+'\n');
  console.log('PASS group/versus popup after the first completed game');
  await button(a,'Rời phòng').waitFor({timeout:15000});
  await button(b,'Rời phòng').waitFor({timeout:15000});
  assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);
  console.log('PASS Đua nhóm hai máy giải qua UI tới đủ 30 câu, kết quả cùng ván, điểm buổi ghi một lần, cả hai còn trong phòng');
  await button(a,'Rời phòng').click();
  await button(b,'Rời phòng').click();
 }catch(e){
  await a.page.screenshot({path:path.join(__dirname,'group-error-a.png'),fullPage:false});
  await b.page.screenshot({path:path.join(__dirname,'group-error-b.png'),fullPage:false});
  console.log('Group visible buttons',await a.page.getByRole('button').allTextContents(),await b.page.getByRole('button').allTextContents());
  throw e;
 }finally{await a.context.close();await b.context.close();}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  await versus(browser);
  await group(browser);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
