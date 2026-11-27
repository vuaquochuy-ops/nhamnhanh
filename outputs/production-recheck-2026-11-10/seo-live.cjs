const assert=require('node:assert/strict');
const {chromium}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   for(const path of ['about','how-to-play','leaderboard','download']){
    const res=await page.goto('https://nhamnhanh.com/'+path+'/',{waitUntil:'networkidle'});
    assert.equal(res.status(),200);
    assert.equal(await page.locator('h1').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow '+width);
    for(const img of await page.locator('img').all()){
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(i=>i.complete&&i.naturalWidth?Promise.resolve():new Promise((resolve,reject)=>{i.addEventListener('load',resolve,{once:true});i.addEventListener('error',()=>reject(Error('image failed '+i.src)),{once:true});}));
    }
    const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).length);
    assert.equal(broken,0,path+' broken images');
   }
  }
  assert.deepEqual(errors,[]);
  const store=await page.locator('a[href*="apps.apple.com"]').first().getAttribute('href');
  assert(store.includes('ct=web_seo'));
  console.log('PASS 4 trang SEO × 3 viewport, ảnh tải đủ, link App Store, console sạch');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
