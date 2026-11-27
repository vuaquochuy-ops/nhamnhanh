const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const site=process.env.QA_SITE||'http://127.0.0.1:39644';
const label='production';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const logs=[],events=[],errors=[];
const txt=(p,text)=>p.page.getByText(text,{exact:typeof text==='string'}).first();
const btn=(p,name)=>p.page.getByRole('button',{name,exact:typeof name==='string'}).first();
const goto=(p,s='')=>p.page.goto(site+'/'+s,{waitUntil:'domcontentloaded'});
const link=code=>'?vs='+code;
const shot=(p,name)=>p.page.screenshot({path:path.join(__dirname,label+'-'+name+'.png')});
function pass(name){logs.push(name);console.log('PASS '+name);}
async function until(fn,name,ms=20000){
 const start=Date.now();while(Date.now()-start<ms){const x=fn();if(x)return x;await sleep(80);}
 throw Error('Timeout: '+name);
}
async function page(context,name){
 const page=await context.newPage();
 const peer={page,context,name,frames:[],sent:[],room:null};
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',req=>{if(req.url().endsWith('/api/research/events')&&req.method()==='POST')try{
  for(const e of req.postDataJSON().events)if(e.type==='versus_invite')events.push(e.data);
 }catch{}});
 page.on('websocket',ws=>{
  ws.on('framereceived',e=>{try{
   const m=JSON.parse(String(e.payload));peer.frames.push(m);
   if(m.t==='room')peer.room=m;
   if(m.t==='start')peer.start=m;
  }catch{}});
  ws.on('framesent',e=>{try{peer.sent.push(JSON.parse(String(e.payload)));}catch{}});
 });
 return peer;
}
async function player(browser,name,{saved=true}={}){
 const context=await browser.newContext({...devices['iPhone 13'],locale:'vi-VN',permissions:['clipboard-read','clipboard-write']});
 const id=crypto.randomBytes(16).toString('hex');
 fs.appendFileSync('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/qa-test-identities.txt','\n# 2026-11-14 production UAT rerun recovery\n'+id+'\n');
 await context.addInitScript(({id,name,saved})=>{
  if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',id);
  if(saved&&!localStorage.getItem('profile:name'))localStorage.setItem('profile:name',name);
 },{id,name,saved});
 return page(context,name);
}
async function create(p){
 await goto(p);
 await btn(p,/^Đấu 1v1/).click();
 await p.page.getByPlaceholder('Ví dụ: Huy',{exact:true}).fill(p.name);
 await btn(p,'Tạo phòng mới').click();
 const room=await until(()=>p.room,'create room');
 await txt(p,'Mời bạn vào đấu').waitFor();
 return room.code;
}
async function join(p,code){
 await goto(p,link(code));
 await until(()=>p.room?.code===code&&p.room?.players.length===2,'join '+p.name);
}
async function away(p,name){
 await txt(p,name+' sợ quá chạy ra ngoài rồi!').waitFor({timeout:30000});
}
async function sprint(p,returned){
 await p.page.waitForTimeout(3300);
 for(let i=0;i<55;i++){
  if(await txt(p,returned).isVisible())return;
  const body=await p.page.locator('body').innerText();
  const line=body.split('\n').find(s=>/[+−–×÷√²³⁴⁵⁶⁷⁸⁹%]/.test(s)&&/^[\d\s+−–×÷√²³⁴⁵⁶⁷⁸⁹%().,của-]+$/.test(s));
  assert(line,'Sprint question '+i+' '+body.slice(-300));
  const expr=line.replace(/(\d+)%\s+của\s+(\d+)/g,'($1/100*$2)').replace(/√(\d+)/g,(_,n)=>String(Math.sqrt(+n)))
    .replace(/([²³⁴⁵⁶⁷⁸⁹])/g,v=>'**'+('²³⁴⁵⁶⁷⁸⁹'.indexOf(v)+2)).replaceAll('×','*').replaceAll('÷','/').replace(/[−–]/g,'-').replaceAll(',','.').replaceAll('%','/100');
  assert(/^[\d\s.+*/()-]+$/.test(expr),expr);
  for(const digit of String(Function('return ('+expr+')')()))await btn(p,digit).click();
  await p.page.waitForTimeout(550);
 }
 throw Error('Sprint did not return to room');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  let a=await player(browser,'An'),b=await player(browser,'Bình');
  const code=await create(a);
  await shot(a,'01a-share');
  await join(b,code);
  await shot(b,'01b-joined');
  const aCtx=a.context;await a.page.close();
  await away(b,'An');await txt(b,/Giữ phòng thêm (10:00|09:59)/).waitFor({timeout:3000});
  await shot(b,'01c-away');
  a=await page(aCtx,'An');await goto(a,link(code));await until(()=>a.room?.players.length===2,'host recovered');
  await txt(b,'Vào phòng rồi!').waitFor();
  await shot(b,'01d-returned');pass('1. Rớt kết nối, đếm 10 phút, chủ phòng quay lại');

  let delayed=await player(browser,'Minh');const lateCode=await create(delayed);await delayed.page.close();
  const pending=(async()=>{
   if(label==='production')await sleep(120000);else await sleep(2200);
   const friend=await player(browser,'Mai');await join(friend,lateCode);await away(friend,'Minh');
   await shot(friend,'02-late-link');pass('2. Link còn vào được khi chủ phòng đã ra ngoài');
  })();
  const leaving=await player(browser,'Hà');const closeCode=await create(leaving);
  await btn(leaving,'Rời phòng').click();await txt(leaving,'Tạo phòng mới').waitFor();
  const challenger=await player(browser,'Lan');await goto(challenger,link(closeCode));
  await txt(challenger,'Hà sợ quá nên giải tán phòng rồi!').waitFor();
  await shot(challenger,'03a-closed');
  await btn(challenger,'Mở phòng thách lại Hà').click();
  await txt(challenger,'Mời bạn vào đấu').waitFor();assert.notEqual(challenger.room.code,closeCode);
  await shot(challenger,'03b-rechallenge');pass('3. Phòng đóng còn tên, mở phòng mới có vé mời');

  const newTab=await page(b.context,'Bình');await join(newTab,code);
  await txt(b,'Bạn đã sang tab khác rồi').waitFor();await shot(b,'04a-moved-old');await shot(newTab,'04b-moved-new');
  await btn(b,'Về trang chủ').click();await btn(b,/^Đấu 1v1/).waitFor();
  b=newTab;pass('4. Tab mới nhận chỗ, tab cũ về Home');

  const extra=await player(browser,'Chi',{saved:false});await goto(extra,link(code));
  await extra.page.getByRole('textbox',{name:'Tên của bạn'}).fill('Chi');
  await btn(extra,'Vào phòng →').click();
  await txt(extra,'An với Bình đang solo kín phòng!').waitFor();await extra.page.getByRole('textbox',{name:'Tên của bạn'}).waitFor();
  await shot(extra,'05a-full');await btn(extra,'Mở phòng Đua nhóm').click();
  await txt(extra,'Sao chép link mời').waitFor();await shot(extra,'05b-group-share');
  pass('5. Phòng đầy có tên hai người, mở Đua nhóm và chia sẻ');

  await a.page.close();await away(b,'An');
  await btn(b,'Chơi Nước Rút trong lúc chờ').click();
  await until(()=>b.sent.some(m=>m.t==='warmup'&&m.active),'warm-up frame');
  a=await page(aCtx,'An');await goto(a,link(code));
  await txt(a,'Bình đang khởi động một ván, chờ chút nhé').waitFor();
  await btn(a,'Sẵn sàng').click();await shot(a,'06a-host-waits');assert(!a.start);
  await shot(b,'06b-solo');
  await sprint(b,'An đã quay lại, vào đấu thôi!');
  await shot(b,'06c-solo-return');await btn(b,'Sẵn sàng').click();
  await until(()=>a.start&&b.start,'duel begins');await shot(b,'06d-duel');
  pass('6. Chơi đủ Nước Rút, giữ ghế, trở về và vào trận');

  await sleep(2400);await a.page.close();
  const end=await until(()=>b.frames.find(m=>m.t==='end'),'disconnect ends duel');
  assert.equal(end.cause,'disconnect');
  await b.page.getByText('Cả nhóm lên app xịn',{exact:true}).waitFor({timeout:15000});
  await shot(b,'07a-warmup-then-duel-app-popup');
  await btn(b,'Để sau').click();
  await btn(b,'Rời phòng').waitFor();await shot(b,'07-disconnect-result');
  pass('7. Mất kết nối giữa trận vẫn kết thúc theo luật cũ');

  let x=await player(browser,'Tú');const xcode=await create(x);const y=await player(browser,'Vân');await join(y,xcode);
  await x.page.close();await away(y,'Tú');await btn(y,'Tạo phòng mới').click();await txt(y,'Mời bạn vào đấu').waitFor();
  assert.notEqual(y.room.code,xcode);await shot(y,'08a-new-from-away');pass('Bổ sung. Tạo phòng mới khi đối thủ vắng');
  await pending;
  await sleep(3500);
  for(const action of ['invite_join_failed','seat_moved','host_away_shown','host_away_action','closed_action','full_action','host_returned']){
   assert(events.some(e=>e.action===action),'Browser telemetry '+action);
  }
  pass('Browser đã gửi đủ các sự kiện cần đọc lại từ DB');
  assert.deepEqual(errors,[]);
 }finally{
  fs.writeFileSync(path.join(__dirname,'production-recovery-qa.json'),JSON.stringify({pass:logs,events:events.map(({action,failDetail,closeReason,choice,awaySec,roomAgeSec,samePage,role,inviteError})=>({action,failDetail,closeReason,choice,awaySec,roomAgeSec,samePage,role,inviteError})),errors},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
