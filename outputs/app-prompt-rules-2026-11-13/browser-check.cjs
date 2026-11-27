const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const site=process.env.QA_SITE||'http://127.0.0.1:39217',out=__dirname;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [name,returning,ua] of [['new',false,''],['returning',true,''],['chrome',true,' CriOS/131.0.0.0']]){
   const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},locale:'vi-VN',userAgent:devices['iPhone 13'].userAgent+ua});
   await context.addInitScript(({returning})=>{if(localStorage.getItem('qa-seeded'))return;localStorage.setItem('qa-seeded','1');if(returning)localStorage.setItem('activation:session:v1',JSON.stringify({session:'b'.repeat(32),firstSession:'a'.repeat(32),firstAt:Date.now()-86400000,lastActivity:Date.now()}));},{returning});
   const page=await context.newPage(),events=[],errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(req.url().includes('/research/events'))try{events.push(...JSON.parse(req.postData()).events);}catch{}});
   await page.goto(site,{waitUntil:'networkidle'});await page.waitForTimeout(1800);
   if(returning){await page.getByText('Lên đời bản xịn: app Nhẩm Nhanh',{exact:true}).waitFor();await page.screenshot({path:path.join(out,'local-'+name+'.png'),fullPage:true});await page.getByRole('button',{name:'Để sau, chơi bản web',exact:true}).click();await page.reload({waitUntil:'networkidle'});await page.waitForTimeout(1400);assert.equal(await page.getByText('Lên đời bản xịn: app Nhẩm Nhanh',{exact:true}).count(),0);}
   else{assert.equal(await page.getByText('Lên đời bản xịn: app Nhẩm Nhanh',{exact:true}).count(),0);await page.screenshot({path:path.join(out,'local-new-home.png'),fullPage:true});console.log('BUTTONS',await page.getByRole('button').allTextContents());}
   console.log('PASS',name,'errors',errors,'events',events.filter(e=>e.data?.action?.startsWith('app_prompt')).map(e=>({action:e.data.action,reason:e.data.reason,caseCode:e.data.caseCode})));
   assert.deepEqual(errors,[]);await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
