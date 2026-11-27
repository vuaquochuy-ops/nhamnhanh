const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const hub=path.resolve(__dirname,'../..');
const site='https://nhamnhanh.com';
const qaFile=path.join(hub,'work/analytics/qa-test-identities.txt');
function identity(label){
 const value=crypto.randomBytes(16).toString('hex');
 fs.appendFileSync(qaFile,'\n# 10/11 production-batch QA '+label+'\n'+value+'\n');
 return value;
}
async function finish(page,retry=false){
 const button=name=>page.getByRole('button',{name,exact:true}).first();
 await (retry?button('Chơi lại'):button('Chơi Leo Tới Nóc')).click({timeout:18000});
 const question=page.getByText(/^\s*\d+\s*[-+−×÷]\s*\d+\s*$/).first();
 const text=await question.innerText({timeout:15000});
 const [,a,op,b]=text.match(/(\d+)\s*([-+−×÷])\s*(\d+)/);
 const answer=({'+':+a + +b,'-':a-b,'−':a-b,'×':a*b,'÷':a/b})[op];
 for(const digit of String(answer))await button(digit).click();
 await button('Kết thúc ván').click();
 await button('Về màn hình chính').waitFor({timeout:15000});
}
async function popup(browser,surface){
 const visitor=identity(surface);
 const phone=devices['iPhone 13'];
 const context=await browser.newContext({...phone,locale:'vi-VN',userAgent:phone.userAgent+(surface==='inapp'?' Barcelona':'')});
 try{
  await context.addInitScript(({visitor,surface})=>{
   if(location.hostname!=='nhamnhanh.com'||localStorage.getItem('qa:release-seeded'))return;
   localStorage.setItem('qa:release-seeded','1');
   localStorage.setItem('visitor:v1',visitor);
   localStorage.setItem('escape:dismissed:v1','1');
   localStorage.setItem('app-download:inapp-dismissed:v1','1');
   localStorage.setItem('homescreen:state:v1',JSON.stringify({completed:0,later:1,closed:true,installed:true,fromApp:true,prompted:true}));
   localStorage.setItem(surface==='inapp'?'app-download:safari-dismissed:v1':'app-download:inapp-dismissed:v2','1');
  },{visitor,surface});
  const page=await context.newPage();
  const errors=[],starts=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{
   if(req.url().endsWith('/api/research/events'))starts.push(...(req.postDataJSON()?.events??[]).filter(e=>e.type==='start'));
  });
  const button=name=>page.getByRole('button',{name,exact:true}).first();
  const download=button('Tải app miễn phí');
  await page.goto(site,{waitUntil:'domcontentloaded'});
  await finish(page);
  if(surface==='safari'){
   await page.waitForTimeout(6000);
   assert(!await download.isVisible());
   assert(!await page.getByText('Góp ý 4 câu cho cá heo',{exact:true}).isVisible());
   assert(!await page.getByText('Bạn quay lại vì điều gì? 🐬',{exact:true}).isVisible());
   await finish(page,true);
  }
  await download.waitFor({timeout:15000});
  console.log('PASS live',surface,'mốc tải app và ưu tiên trước khảo sát, dấu cũ/luồng kia không chặn');
  assert(starts.length>0);
  assert(starts.every(e=>Number.isInteger(e.data.ticketWaitMs)));
  console.log('PASS live',surface,'tracking start có thời gian chờ vé',starts.map(e=>e.data.ticketSource).join(','));
  const newKey=surface==='inapp'?'app-download:inapp-dismissed:v2':'app-download:safari-dismissed:v1';
  await page.getByRole('link',{name:'Tạo tài khoản',exact:true}).click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),newKey),null);
  await page.goto(site,{waitUntil:'domcontentloaded'});
  await finish(page);
  await download.waitFor({timeout:15000});
  await button(surface==='inapp'?'Để sau, chơi tiếp ở đây':'Để sau').click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),newKey),'1');
  await page.goto(site,{waitUntil:'domcontentloaded'});
  await finish(page);
  await page.waitForTimeout(5000);
  assert(!await download.isVisible());
  assert.deepEqual(errors,[]);
  console.log('PASS live',surface,'Tạo tài khoản không lưu bỏ qua, Để sau lưu riêng, reload không tự mở lại, console sạch');
 }finally{await context.close();}
}
async function move(browser){
 const visitor=identity('domain-move-large');
 const context=await browser.newContext({...devices['iPhone 13'],locale:'vi-VN'});
 try{
  await context.addInitScript(visitor=>{
   if(location.hostname!=='nham-nhanh.vercel.app'||localStorage.getItem('qa:large-seeded'))return;
   localStorage.setItem('qa:large-seeded','1');
   localStorage.setItem('visitor:v1',visitor);
   localStorage.setItem('pb:s7:sprint','42000');
   localStorage.setItem('qa:large-payload','abcdefghij0123456789'.repeat(173000));
  },visitor);
  const page=await context.newPage();
  const start=Date.now();
  await page.goto('https://nham-nhanh.vercel.app/',{waitUntil:'domcontentloaded'});
  await page.waitForURL(url=>url.hostname==='nhamnhanh.com',{timeout:25000});
  await page.getByRole('button',{name:'Chơi Leo Tới Nóc',exact:true}).waitFor({timeout:25000});
  const data=await page.evaluate(()=>({bytes:localStorage.getItem('qa:large-payload')?.length,pb:localStorage.getItem('pb:s7:sprint'),visitor:localStorage.getItem('visitor:v1')}));
  assert.equal(data.bytes,3460000);
  assert.equal(data.pb,'42000');
  assert.equal(data.visitor,visitor);
  console.log('PASS live chuyển domain 3.460.000 ký tự, giữ kỷ lục/visitor, ms',Date.now()-start);
  await page.goto('https://nham-nhanh.vercel.app/',{waitUntil:'domcontentloaded'});
  await page.waitForURL(url=>url.hostname==='nhamnhanh.com',{timeout:15000});
  console.log('PASS live mở lại link cũ sang domain mới');
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const results=await Promise.allSettled([popup(browser,'inapp'),popup(browser,'safari'),move(browser)]);
  for(const result of results)if(result.status==='rejected')throw result.reason;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
