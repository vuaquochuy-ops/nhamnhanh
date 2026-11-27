const {chromium,devices}=require('/Users/danghuy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const site=process.env.QA_SITE||'http://127.0.0.1:39217',prefix='production',out=__dirname,DAY=86400000;
const vnDay=ms=>new Date(ms+7*3600000).toISOString().slice(0,10);
const headline='Lên đời bản xịn: app Nhẩm Nhanh',resultTitle='Phá kỷ lục trên app xịn';
const reports=[];
const shot=(p,name)=>p.screenshot({path:path.join(out,`${prefix}-${name}.png`),fullPage:false});
async function context(browser,{returning=false,state,ua='',standalone=false}={}){
 const id=require('node:crypto').randomBytes(16).toString('hex');fs.appendFileSync('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/qa-test-identities.txt','\n# 14/11 production UAT qa-web\n'+id+'\n');
 const c=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},locale:'vi-VN',userAgent:ua||devices['iPhone 13'].userAgent});
 await c.addInitScript(id=>{if(!localStorage.getItem('visitor:v1'))localStorage.setItem('visitor:v1',id);},id);
 await c.addInitScript(({returning,state,standalone})=>{if(standalone)Object.defineProperty(navigator,'standalone',{value:true});if(localStorage.getItem('qa:seed'))return;localStorage.setItem('qa:seed','1');if(returning)localStorage.setItem('activation:session:v1',JSON.stringify({session:'b'.repeat(32),firstSession:'a'.repeat(32),firstAt:Date.now()-86400000,lastActivity:Date.now()}));if(state)localStorage.setItem('app-download:policy:v3',JSON.stringify(state));},{returning,state,standalone});
 const p=await c.newPage(),events=[],errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/research/events'))try{events.push(...r.postDataJSON().events);}catch{}});
 return {c,p,events,errors};
}
async function finishSprint(p,retry=false){
 if(retry)await p.getByRole('button',{name:'Chơi lại',exact:true}).click();else await p.getByRole('button',{name:/Nước Rút/}).first().click();
 await p.waitForTimeout(3400);
 for(let i=0;i<60;i++){
 if(await p.getByRole('button',{name:'Về màn hình chính',exact:true}).count())break;
  const body=await p.locator('body').innerText();const line=body.split('\n').find(s=>/[+−–×÷√²³⁴⁵⁶⁷⁸⁹%]/.test(s)&&/^[\d\s+−–×÷√²³⁴⁵⁶⁷⁸⁹%().,của-]+$/.test(s));
  assert(line,'question '+i+' '+body.slice(-350));
  const expr=line.replace(/(\d+)%\s+của\s+(\d+)/g,'($1/100*$2)').replace(/√(\d+)/g,(_,n)=>String(Math.sqrt(+n))).replace(/([²³⁴⁵⁶⁷⁸⁹])/g,v=>'**'+('²³⁴⁵⁶⁷⁸⁹'.indexOf(v)+2)).replaceAll('×','*').replaceAll('÷','/').replace(/[−–]/g,'-').replaceAll(',','.').replaceAll('%','/100');assert(/^[\d\s.+*/()-]+$/.test(expr),expr);const n=Function('return ('+expr+')')();
  for(const digit of String(n))await p.getByRole('button',{name:digit,exact:true}).click();
  await p.waitForTimeout(650);
 }
 await p.getByRole('button',{name:'Về màn hình chính',exact:true}).waitFor({timeout:20000});
 await p.waitForTimeout(5200);
}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 let f=await context(browser);try{
  await f.p.goto(site,{waitUntil:'networkidle'});await f.p.waitForTimeout(1100);assert.equal(await f.p.getByText(headline,{exact:true}).count(),0);await shot(f.p,'01-new-home');
  await finishSprint(f.p);await f.p.getByText(resultTitle,{exact:true}).waitFor();await shot(f.p,'01-first-sprint-A1');assert(f.events.some(e=>e.data?.action==='app_prompt_shown'&&e.data.caseCode==='A1'));
  await f.p.getByRole('button',{name:'Để sau',exact:true}).click();await finishSprint(f.p,true);assert.equal(await f.p.getByText(resultTitle,{exact:true}).count(),0);await shot(f.p,'02-second-game');await f.p.goto(site,{waitUntil:'networkidle'});await f.p.waitForTimeout(1400);assert.equal(await f.p.getByText(headline,{exact:true}).count(),0);await shot(f.p,'02-reload');reports.push({step:'1–2',pass:true,events:f.events.filter(e=>e.data?.action?.startsWith('app_prompt')).map(e=>e.data)});
 }catch(e){await shot(f.p,'failure-solo');console.log(await f.p.locator('body').innerText());throw e;}finally{await f.c.close();}
 const now=Date.now();
 const homeCases=[
 ['03-yesterday-C1',{laterStreak:1,lastLaterAt:now-DAY,laterDay:vnDay(now-DAY),lastShownDay:vnDay(now-DAY)},true],
 ['04-day4-backoff',{laterStreak:3,lastLaterAt:now-DAY,lastShownDay:vnDay(now-DAY)},false],
 ['04-day5-backoff',{laterStreak:3,lastLaterAt:now-2*DAY,lastShownDay:vnDay(now-2*DAY)},false],
 ['04-day6-backoff-end',{laterStreak:3,lastLaterAt:now-3*DAY,lastShownDay:vnDay(now-3*DAY)},true],
 ['05-store-cooldown',{laterStreak:0,storeOpenAt:now-DAY,lastShownDay:vnDay(now-DAY)},false],
 ['05-store-cooldown-end',{laterStreak:0,storeOpenAt:now-2*DAY-1000,lastShownDay:vnDay(now-2*DAY)},true],
 ];
 for(const [label,state,show] of homeCases){f=await context(browser,{returning:true,state});try{await f.p.goto(site,{waitUntil:'networkidle'});await f.p.waitForTimeout(1800);assert.equal(await f.p.getByText(headline,{exact:true}).count(),show?1:0,label);await shot(f.p,label);reports.push({step:label,pass:true,events:f.events.filter(e=>e.data?.action?.startsWith('app_prompt')).map(e=>e.data)});}finally{await f.c.close();}}
 f=await context(browser,{returning:true});try{await f.p.route('https://apps.apple.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'App Store QA destination'}));await f.p.goto(site,{waitUntil:'networkidle'});await f.p.getByText(headline,{exact:true}).waitFor();await f.p.getByRole('button',{name:'Tải app miễn phí',exact:true}).click();await f.p.waitForURL(/apps.apple.com/);assert.equal(new URL(f.p.url()).searchParams.get('ct'),'web_entry');await shot(f.p,'05-app-store-link');await f.p.goto(site,{waitUntil:'networkidle'});await f.p.waitForTimeout(1500);assert.equal(await f.p.getByText(headline,{exact:true}).count(),0);reports.push({step:'5 store click',pass:true});}finally{await f.c.close();}
 for(const [label,ua,show,standalone] of [['06-chrome',devices['iPhone 13'].userAgent+' CriOS/131.0.0.0',true,false],['12-android','Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36',false,false],['12-android-threads','Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36 Barcelona/1',false,false],['12-desktop','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15',false,false],['13-standalone',devices['iPhone 13'].userAgent,false,true]]){f=await context(browser,{returning:true,ua,standalone});try{await f.p.goto(site,{waitUntil:'networkidle'});await f.p.waitForTimeout(1600);assert.equal(await f.p.getByText(headline,{exact:true}).count(),show?1:0,label);await shot(f.p,label);reports.push({step:label,pass:true});}finally{await f.c.close();}}
 fs.writeFileSync(path.join(out,prefix+'-qa-web.json'),JSON.stringify(reports,null,2));console.log('PASS web matrix',reports.map(r=>r.step));
}finally{fs.writeFileSync(path.join(out,prefix+'-qa-web-progress.json'),JSON.stringify(reports,null,2));await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
