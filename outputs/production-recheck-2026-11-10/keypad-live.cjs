const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const digits of ['123','789']){
   const page=await browser.newPage({...devices['iPhone 13'],locale:'vi-VN'});
   const visitor=crypto.randomBytes(16).toString('hex');
   fs.appendFileSync(path.resolve(__dirname,'../../work/analytics/qa-test-identities.txt'),'\n# 10/11 keypad recheck\n'+visitor+'\n');
   await page.addInitScript(id=>{if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',id);},visitor);
   await page.goto('https://nhamnhanh.com/',{waitUntil:'networkidle'});
   await page.getByRole('button',{name:'Đổi bàn phím',exact:true}).click();
   await page.getByRole('radio',{name:digits+' ở trên',exact:true}).click();
   await page.getByRole('button',{name:'Xong, dùng bàn phím này',exact:true}).click();
   await page.getByRole('button',{name:/Góc luyện tập/}).click();
   await page.getByRole('button',{name:'Tất cả dạng',exact:true}).click();
   const opened=page.waitForResponse(response=>{
    if(!response.url().includes('/api/training'))return false;
    try{return response.request().postDataJSON()?.action==='OPEN';}catch{return false;}
   });
   await page.locator('[data-measure-course="M4"]').click();
   await opened;
   await page.waitForTimeout(200);
   await page.getByRole('button',{name:'Cùng làm một câu',exact:true}).first().click();
   const pad=page.locator('.keypad');
   await pad.waitFor({timeout:15000});
   assert.deepEqual((await pad.getByRole('button').allTextContents()).slice(0,3),digits.split(''));
   await pad.getByRole('button',{name:'2',exact:true}).click();
   console.log('PASS bàn phím luyện tập',digits,'ở trên, phím 2 nhận chạm');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
