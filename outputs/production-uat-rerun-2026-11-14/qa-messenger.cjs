const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const site=process.env.QA_SITE||'http://127.0.0.1:39703';
const prefix='production';
const btn=(page,name)=>page.getByRole('button',{name,exact:typeof name==='string'}).first();
const goto=(page,href)=>page.goto(href,{waitUntil:'domcontentloaded'});
async function player(browser,name,messenger=false) {
  const mobile=devices['iPhone 13'];
  const context=await browser.newContext({...mobile,locale:'vi-VN',userAgent:mobile.userAgent+(messenger?' [FBAN/MessengerForiOS;FBAV/530.0.0;FBIOS]':'')});
  const visitor=crypto.randomBytes(16).toString('hex');
  fs.appendFileSync('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/qa-test-identities.txt','\n# 2026-11-14 production UAT rerun messenger\n'+visitor+'\n');
  await context.addInitScript(({name,visitor})=>{
    localStorage.setItem('profile:name',name);
    if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',visitor);
    Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{window.testSharePayload=payload;}});
  },{name,visitor});
  const page=await context.newPage();
  return {page,context};
}
async function meta(request,href) {
  const response=await request.get(href,{headers:{'User-Agent':'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'}});
  assert.equal(response.status(),200);
  const body=await response.text();
  const match=body.match(/<meta property="og:url" content="([^"]+)"/);
  assert(match,'og:url');
  return new URL(match[1].replaceAll('&amp;','&'));
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const results=[];
 const check=(label)=>{results.push(label);console.log('PASS '+label);};
 try{
  const host=await player(browser,'An');
  await goto(host.page,site+'/');
  await btn(host.page,/^Đấu 1v1/).click();
  await host.page.getByPlaceholder('Ví dụ: Huy',{exact:true}).fill('An');
  await btn(host.page,'Tạo phòng mới').click();
  await btn(host.page,/Gửi link mời/).click();
  const shared=await host.page.evaluate(()=>window.testSharePayload);
  const href=new URL(shared.url);
  const code=href.pathname.match(/^\/vs\/(\d{6})$/)?.[1];
  assert(code,'Room code must be part of the shared URL path');
  assert.equal(href.searchParams.get('utm_medium'),'versus_invite');
  assert.equal(href.origin,site);
  check('Gửi link mời chuyển URL phòng riêng vào hộp chia sẻ');

  const old=site+'/?vs='+code+'&utm_source=friend&utm_medium=versus_invite';
  const paths=[href.href,site+'/vs/'+code,old];
  for(const url of paths) {
    const preview=await meta(host.context.request,url);
    assert.equal(preview.pathname,href.pathname);
    assert.equal(preview.searchParams.get('utm_medium'),'versus_invite');
    assert.equal(preview.origin,site);
  }
  const home=await meta(host.context.request,site+'/');
  assert.equal(home.pathname,'/');
  check('Preview Meta của link mới, link bỏ query và link cũ đều trỏ về phòng');

  const guest=await player(browser,'Bình',true);
  await goto(guest.page,site+href.pathname);
  await guest.page.getByText('Vào phòng rồi!',{exact:true}).waitFor({timeout:16000});
  await guest.page.screenshot({path:path.join(__dirname,prefix+'-joined.png')});
  assert.equal(new URL(guest.page.url()).pathname,'/','Gỡ đường dẫn sau khi vào để reload không tự mở lời mời');
  check('Chrome giả UA Messenger, bỏ toàn bộ query, vào đúng phòng');

  const same=await guest.context.newPage();
  await goto(same,old);
  await same.getByText('Vào phòng rồi!',{exact:true}).waitFor({timeout:16000});
  await guest.page.getByText('Bạn đã sang tab khác rồi',{exact:true}).waitFor();
  check('Link cũ vẫn vào đúng phòng và chuyển ghế cùng trình duyệt');
  await btn(host.page,'Rời phòng').click();
  const closed=await player(browser,'Minh',true);
  await goto(closed.page,href.href+'&fbclid=qa');
  await closed.page.getByText('An sợ quá nên giải tán phòng rồi!',{exact:true}).waitFor({timeout:16000});
  await closed.page.screenshot({path:path.join(__dirname,prefix+'-closed.png')});
  check('Link dạng mới kèm fbclid vào đúng màn phòng đóng');
 } finally {
  fs.writeFileSync(path.join(__dirname,'production-messenger-qa.json'),JSON.stringify({results},null,2)+'\n');
  await browser.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
