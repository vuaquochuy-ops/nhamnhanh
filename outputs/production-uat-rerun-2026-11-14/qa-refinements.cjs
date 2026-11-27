const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const site=process.env.QA_SITE||'http://127.0.0.1:39707';
const label='production';
const out=__dirname;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const btn=(p,name)=>p.page.getByRole('button',{name,exact:typeof name==='string'}).first();
const txt=(p,s)=>p.page.getByText(s,{exact:typeof s==='string'}).first();
const shot=(p,name)=>p.page.screenshot({path:path.join(out,label+'-'+name+'.png')});
const log=[],errors=[];
const pass=(s)=>{log.push(s);console.log('PASS '+s);};
async function wait(fn,what){
 const start=Date.now();
 while(Date.now()-start<17000){const found=fn();if(found)return found;await sleep(50);}
 throw Error('Chờ '+what);
}
async function page(context){
 const p={context,page:await context.newPage(),frames:[]};
 p.page.on('pageerror',e=>errors.push(e.message));
 p.page.on('websocket',ws=>ws.on('framereceived',e=>{try{p.frames.push(JSON.parse(String(e.payload)));}catch{}}));
 return p;
}
async function player(browser,name,tablet=false){
 const device=tablet?devices['iPad (gen 7)']:devices['iPhone 13'];
 const context=await browser.newContext({...device,locale:'vi-VN',viewport:tablet?{width:834,height:1112}:device.viewport});
 const visitor=crypto.randomBytes(16).toString('hex');
 fs.appendFileSync('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/qa-test-identities.txt','\n# 2026-11-14 production UAT rerun refinements\n'+visitor+'\n');
 await context.addInitScript(({name,visitor})=>{
  localStorage.setItem('profile:name',name);
  if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',visitor);
 },{name,visitor});
 return page(context);
}
const go=(p,route='/')=>p.page.goto(site+route,{waitUntil:'domcontentloaded'});
const join=async(p,code)=>{await go(p,'/vs/'+code);return wait(()=>p.frames.find(m=>m.t==='room'&&m.code===code&&m.players.length===2),'vào đúng phòng');};
async function create(p,name){
 await go(p);
 await btn(p,/^Đấu 1v1/).click();
 await p.page.getByPlaceholder('Ví dụ: Huy',{exact:true}).fill(name);
 await btn(p,'Tạo phòng mới').click();
 const m=await wait(()=>p.frames.find(m=>m.t==='room'),'tạo phòng');
 return m.code;
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const host=await player(browser,'Huy');
  let peer=await player(browser,'An',true);
  const first=await create(host,'Huy');
  await join(peer,first);
  const third=await player(browser,'Khách');
  await go(third,'/vs/'+first);
  const full=third.page.getByRole('heading',{name:'Huy với An đang solo kín phòng!'});
  await full.waitFor();
  assert.equal(await full.locator('span').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 228, 92)');
  await shot(third,'01-full-phone');
  pass('Phòng đầy có tiêu đề highlight vàng trên iPhone');
  await host.page.close();
  const away=peer.page.getByRole('heading',{name:'Huy sợ quá chạy ra ngoài rồi!'});
  await away.waitFor();
  assert.equal(await away.locator('span').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 228, 92)');
  const firstButton=await btn(peer,'Chơi Nước Rút trong lúc chờ').boundingBox();
  const secondButton=await btn(peer,'Tạo phòng mới').boundingBox();
  assert(firstButton&&secondButton&&firstButton.width<=620);
  assert(secondButton.y-(firstButton.y+firstButton.height)>=9);
  assert(Math.abs(firstButton.x+firstButton.width/2-834/2)<2);
  await shot(peer,'02-away-tablet');
  pass('Tạm vắng trên iPad: tiêu đề nổi, cột giữa, hai nút có khoảng cách');
  const currentHost=await page(host.context);
  await join(currentHost,first);
  await btn(currentHost,'Sẵn sàng').click();
  await btn(peer,'Sẵn sàng').click();
  await wait(()=>peer.frames.find(m=>m.t==='start'),'bắt đầu trận');
  await sleep(2500);
  await currentHost.page.close();
  const end=await wait(()=>peer.frames.find(m=>m.t==='end'),'kết quả mất mạng');
  assert.equal(end.cause,'disconnect');
  await sleep(1800);
  assert.equal(await peer.page.getByText('Cả nhóm lên app xịn',{exact:true}).count(),0,'A quit is not the first completed game');
  assert.deepEqual(end.history.players.map(p=>p.wins),[0,0]);
  const resultRoom=await wait(()=>peer.frames.find(m=>m.t==='room'&&m.pair?.last?.cause==='disconnect'),'tỷ số trong phòng sau trận');
  assert(resultRoom.players.every(p=>p.wins===0));
  await txt(peer,'Bạn thắng vì Huy mất kết nối.').waitFor();
  await txt(peer,'Không tính vào tỷ số đối đầu.').waitFor();
  await sleep(1400);
  await shot(peer,'03-result-network');
  await btn(peer,/Các trận gần nhất/).click();
  await txt(peer,'Huy mất kết nối').waitFor();
  await txt(peer,/Không tính vào tỷ số đối đầu\./).waitFor();
  await shot(peer,'04-result-history');
  pass('Kết quả nêu rõ nguyên nhân thắng; lịch sử mở rộng gắn tag và giữ 0–0');
  const newHost=await page(host.context);
  const second=await create(newHost,'Huy');
  const peerContext=peer.context;
  await peer.page.close();
  peer=await page(peerContext);
  const latest=await join(peer,second);
  assert(latest.pair.recent[latest.players[1].id].includes('disconnect'));
  assert.deepEqual(Object.values(latest.pair.wins),[0,0]);
  await txt(peer,'Trận trước Huy sợ chạy mất dép.').waitFor();
  await txt(peer,'Mất mạng').waitFor();
  await txt(newHost,'Trận trước bạn mất mạng. Đấu lại nào!').waitFor();
  await shot(peer,'05-lobby-history');
  pass('Phòng mới đọc đúng lịch sử hai phía, không hiện dấu thua cho ván rớt mạng');
  assert.deepEqual(errors,[]);
 } finally {
  fs.writeFileSync(path.join(out,'production-refinements-qa.json'),JSON.stringify({pass:log,errors},null,2)+'\n');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
