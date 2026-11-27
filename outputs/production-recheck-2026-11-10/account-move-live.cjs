const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const old='https://nham-nhanh.vercel.app',site='https://nhamnhanh.com';
const qa=path.resolve(__dirname,'../../work/analytics/qa-test-identities.txt');
function record(id,label){fs.appendFileSync(qa,'\n# 10/11 recheck '+label+'\n'+id+'\n');}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({...devices['iPhone 13'],locale:'vi-VN'});
 const visitor=crypto.randomBytes(16).toString('hex'),suffix=crypto.randomBytes(6).toString('hex'),password=crypto.randomBytes(24).toString('hex');
 const headers=origin=>({'X-Nham-Client':'1','Origin':origin,'Content-Type':'application/json'});
 let account=null;
 try{
  record(visitor,'account move visitor');
  const response=await context.request.post(old+'/api/register',{headers:headers(old),data:{name:'QA Move Check',email:'qa-move-'+suffix+'@example.invalid',password},timeout:20000});
  assert.equal(response.status(),200,'Create isolated QA account');
  account=await response.json();
  assert(account.user?.id);
  record(account.user.id,'temporary account move');
  await context.addInitScript(visitor=>{
   if(location.hostname!=='nham-nhanh.vercel.app'||localStorage.getItem('qa:move-account'))return;
   localStorage.setItem('qa:move-account','1');
   localStorage.setItem('visitor:v1',visitor);
   localStorage.setItem('pb:s7:sprint','43000');
   localStorage.setItem('pb:b8:blitz','321');
   localStorage.setItem('keyboard:layout:v1','phone');
   localStorage.setItem('qa:payload','0123456789abcdef'.repeat(30000));
  },visitor);
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const started=Date.now();
  await page.goto(old+'/?qa=account-move',{waitUntil:'domcontentloaded'});
  await page.waitForURL(url=>url.hostname==='nhamnhanh.com',{timeout:25000,waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Chơi Leo Tới Nóc',exact:true}).waitFor({timeout:20000});
  const me=await page.evaluate(async()=>{const r=await fetch('/api/me',{credentials:'include'});return {status:r.status,data:await r.json()};});
  assert.equal(me.status,200);assert.equal(me.data.user.id,account.user.id);
  const saved=await page.evaluate(()=>({visitor:localStorage.getItem('visitor:v1'),sprint:localStorage.getItem('pb:s7:sprint'),blitz:localStorage.getItem('pb:b8:blitz'),keyboard:localStorage.getItem('keyboard:layout:v1'),size:localStorage.getItem('qa:payload')?.length}));
  assert.deepEqual(saved,{visitor,sprint:'43000',blitz:'321',keyboard:'phone',size:480000});
  assert(await page.getByRole('button',{name:'QA Move Check',exact:true}).isVisible());
  console.log('PASS chuyển domain có đăng nhập, giữ đúng tài khoản/UI, kỷ lục/keyboard/480KB và visitor, ms',Date.now()-started);
  await page.goto(old+'/',{waitUntil:'domcontentloaded'});
  await page.waitForURL(url=>url.hostname==='nhamnhanh.com',{timeout:15000,waitUntil:'domcontentloaded'});
  const again=await context.request.get(site+'/api/me');
  assert.equal((await again.json()).user.id,account.user.id);
  assert.deepEqual(errors,[]);
  console.log('PASS mở lại link cũ vẫn tới domain mới và giữ đăng nhập, console sạch');
 }finally{
  if(account){
   const response=await context.request.post(site+'/api/delete-account',{headers:headers(site),data:{confirmation:'XOA TAI KHOAN',password},timeout:30000});
   if(response.status()!==200){
    const fallback=await context.request.post(old+'/api/delete-account',{headers:headers(old),data:{confirmation:'XOA TAI KHOAN',password},timeout:30000});
    assert.equal(fallback.status(),200,'Remove own temporary QA account');
   }
   console.log('PASS đã dọn tài khoản QA vừa tạo');
  }
  await context.close();await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
