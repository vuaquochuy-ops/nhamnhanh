const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const pages=await(await fetch('http://127.0.0.1:9228/json/list')).json();
 const socket=new WebSocket(pages.find(p=>p.type==='page'&&(p.url.startsWith('http://127.0.0.1:65518')||p.url==='about:blank')).webSocketDebuggerUrl),pending=new Map(),errors=[];let id=0;
 await new Promise(r=>socket.addEventListener('open',r,{once:true}));
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<80;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,100));}throw Error('Timeout '+expression);};
 const navigate=async(lang,w,h)=>{await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await cdp('Page.navigate',{url:`http://127.0.0.1:65518/?lang=${lang}&device=${w>=768?'tablet':'phone'}&v=default-on`});await wait("document.readyState==='complete' && !!window.__analyticsEnabled && window.__consentState().ready");};
 const click=async text=>evaluate(`(()=>{const e=[...document.querySelectorAll('[role=button],button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!e)throw Error('Missing button '+${JSON.stringify(text)});e.click();return true;})()`);
 const shot=async name=>{const r=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(__dirname,name),Buffer.from(r.data,'base64'));};
 await cdp('Runtime.enable');await cdp('Page.enable');await navigate('vi',390,844);
 await evaluate("localStorage.removeItem('privacy:usage-analytics:v1')");
 const layouts=[];
 for(const [lang,w,h]of[['vi',390,844],['en',320,568],['en',820,1180]]){
  await navigate(lang,w,h);assert.equal(await evaluate('window.__analyticsEnabled()'),true);
  assert.equal(await evaluate('window.__consentState().choice'),'unknown','No invented affirmative consent');
  assert.equal(await evaluate("!!document.querySelector('[data-testid=analytics-consent-card]')"),false);
  assert.equal(await evaluate("document.body.textContent.includes('No, thanks')||document.body.textContent.includes('Không, cảm ơn')"),false);
  const bounds=await evaluate('({viewport:innerWidth,content:document.documentElement.scrollWidth})');assert(bounds.content<=w);layouts.push({lang,w,h,...bounds});await shot(`home-${lang}-${w}.png`);
 }
 await navigate('vi',390,844);
 await evaluate("document.querySelector('[aria-label=\"Mở cài đặt và tài khoản\"]').click()");await click('Quyền riêng tưPhân tích đang bật');
 await wait("!!document.querySelector('input[type=checkbox]')");assert.equal(await evaluate("document.querySelector('input[type=checkbox]').checked"),true);await shot('privacy-on-vi-390.png');
 await evaluate("document.querySelector('input[type=checkbox]').click()");await wait("!window.__analyticsEnabled()&&!window.__consentState().saving");await shot('privacy-off-vi-390.png');
 await cdp('Page.reload');await wait("document.readyState==='complete' && !!window.__analyticsEnabled && window.__consentState().ready");assert.equal(await evaluate('window.__analyticsEnabled()'),false,'Saved opt-out survives reload');
 await evaluate("document.querySelector('[aria-label=\"Mở cài đặt và tài khoản\"]').click()");await click('Quyền riêng tưPhân tích đang tắt');await evaluate("document.querySelector('input[type=checkbox]').click()");await wait("window.__analyticsEnabled()&&!window.__consentState().saving");
 await evaluate("document.querySelector('[role=link]').click()");await wait("location.pathname==='/privacy.html'&&document.readyState==='complete'");
 assert(await evaluate("document.body.textContent.includes('legitimate interests')"));assert(await evaluate("document.body.textContent.includes('trong phạm vi pháp luật áp dụng cho phép')"));await shot('policy-vi-390.png');
 await cdp('Page.navigate',{url:'http://127.0.0.1:65518/privacy.en.html'});await wait("location.pathname==='/privacy.en.html'&&document.readyState==='complete'");
 assert(await evaluate("document.body.textContent.includes('enabled by default')&&document.body.textContent.includes('where applicable law permits')"));
 assert.deepEqual(errors,[]);
 await navigate('vi',390,844);await evaluate("localStorage.removeItem('privacy:usage-analytics:v1')");await navigate('vi',390,844);
 fs.writeFileSync(path.join(__dirname,'browser-checks.json'),JSON.stringify({layouts,checks:['default on','unknown is not consent','no consent card/buttons','no overflow','settings switch','opt-out survives reload','re-enable','local VI/EN policy with qualified legitimate-interests text'],errors},null,2));socket.close();console.log('PASS: no prompt, default-on, saved opt-out, settings toggle and local policy in 3 viewports.');
})().catch(e=>{console.error(e);process.exit(1)});
