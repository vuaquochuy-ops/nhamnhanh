// Logic/markup harness, not a browser or visual QA substitute.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/review.html','utf8');
const data=html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1];
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
const elements=new Map(),storage={};let formChecks=0,renderChecks=0,exported=0;
function node(){return{value:'',textContent:'',innerHTML:'',children:[],appendChild(n){this.children.push(n)},click(){exported++},querySelectorAll(sel){
 if(sel==='button')return [...this.innerHTML.matchAll(/<button[^>]*data-unit="([^"]+)"[^>]*>/g)].map(m=>({dataset:{unit:m[1]}}));
 if(sel!=='.practice form')return [];
 return [...this.innerHTML.matchAll(/<form data-answer="([^"]*)" data-hint="([^"]*)">([\s\S]*?)<\/form>/g)].map(m=>{
  const input={value:''},help={},feedback={};return{dataset:{answer:m[1],hint:m[2]},nextElementSibling:feedback,querySelector(q){return q==='input'?input:help}};
 });
}}}
const doc={querySelector(s){if(!elements.has(s))elements.set(s,node());return elements.get(s)},createElement:node};
doc.querySelector('#data').textContent=data;
const ctx=vm.createContext({document:doc,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},location:{hash:'#S1'},history:{replaceState(){}},window:{scrollTo(){},addEventListener(){}},Blob,URL:{createObjectURL(){return'blob:test'},revokeObjectURL(){}},setTimeout:f=>f(),console});
vm.runInContext(js,ctx);
assert.equal(vm.runInContext('units.length',ctx),83);
for(let i=0;i<83;i++){
 vm.runInContext(`go(${i})`,ctx);const main=doc.querySelector('#main');
 assert.ok(main.innerHTML.includes('Cách nhẩm · Người chơi thấy đầu tiên'));assert.ok(main.innerHTML.includes('Góp ý cho bài này'));
 const forms=main.querySelectorAll('.practice form');assert.ok(forms.length>=2);renderChecks++;
 // Trigger the actual handlers attached by render, using the same returned form nodes.
 const attached=[];const prior=main.querySelectorAll.bind(main);main.querySelectorAll=s=>{const result=prior(s);attached.push(...result);return result};vm.runInContext('render()',ctx);main.querySelectorAll=prior;
 for(const f of attached){f.querySelector('input').value=f.dataset.answer;f.onsubmit({preventDefault(){}});assert.match(f.nextElementSibling.textContent,/Đúng rồi/);f.querySelector('input').value=String(Number(f.dataset.answer)+1);f.onsubmit({preventDefault(){}});assert.match(f.nextElementSibling.textContent,/Chưa đúng/);f.querySelector('[data-help]').onclick();assert.equal(f.nextElementSibling.textContent,f.dataset.hint);formChecks++;}
}
vm.runInContext("go(units.findIndex(u=>u.id==='S3'))",ctx);doc.querySelector('#review-status').value='fix';doc.querySelector('#note').value='Cần thêm minh họa 2^11';doc.querySelector('#note').oninput();assert.ok(Object.values(storage)[0].includes('Cần thêm minh họa'));
vm.runInContext("query='nhan11';cat='';list()",ctx);assert.match(doc.querySelector('#count').textContent,/^Hiển thị 1 \/ 83/);
doc.querySelector('#export').onclick();assert.equal(exported,1);
let questionPools=0;
for(let i=0;i<83;i++){
 vm.runInContext(`go(${i})`,ctx);
 const n=vm.runInContext('questionBank[units[index].id].pools.length',ctx);
 for(let j=0;j<n;j++){
  vm.runInContext(`questionState.stage=${j};questionState.answers=false;questionState.all=false;render()`,ctx);
  const out=JSON.parse(vm.runInContext('JSON.stringify((()=>{const u=units[index],p=questionBank[u.id].pools[questionState.stage];return {uid:u.id,len:previewBatch(u,p).length,expected:Math.min(p.requestedTotal||20,p.rows.length),rows:p.rows,targets:questionBank[u.id].targets}})())',ctx));
  assert.equal(out.len,out.expected);assert.ok(out.len>0);assert.equal(new Set(out.rows.map(r=>r[0])).size,out.rows.length);
  for(const r of out.rows)assert.ok(r[2]>=0&&r[2]<out.targets.length);
  assert.ok(doc.querySelector('#main').innerHTML.includes('Câu hỏi trong từng bước'));assert.ok(doc.querySelector('#main').innerHTML.includes('•••'));questionPools++;
 }
}
vm.runInContext("go(units.findIndex(u=>u.id==='M4'))",ctx);
doc.querySelector('#question-answers').onclick();assert.equal(vm.runInContext('questionState.answers',ctx),true);
doc.querySelector('#question-stage').onchange({target:{value:'0'}});assert.equal(vm.runInContext('questionState.stage',ctx),0);assert.equal(vm.runInContext('questionState.answers',ctx),false);
const before=vm.runInContext('JSON.stringify(previewBatch(units[index],questionBank.M4.pools[0]))',ctx);doc.querySelector('#question-shuffle').onclick();assert.notEqual(vm.runInContext('JSON.stringify(previewBatch(units[index],questionBank.M4.pools[0]))',ctx),before);
doc.querySelector('#question-all').onclick();assert.equal(vm.runInContext('questionState.all',ctx),true);doc.querySelector('#question-more').onclick();assert.equal(vm.runInContext('questionState.limit',ctx),100);
assert.equal(vm.runInContext('questionBank.M4.pools.length',ctx),3);assert.equal(vm.runInContext('questionBank.M4.pools[0].targetMs',ctx),2100);assert.equal(vm.runInContext('questionBank.M4.pools[1].targetMs',ctx),3300);
assert.equal(vm.runInContext('questionBank.S3.targets.length',ctx),5);assert.equal(vm.runInContext("questionBank['T1-times25-root'].pools[0].distinct",ctx),19);
assert.equal(vm.runInContext("[...new Set(questionBank['SQ20-29'].targets.map(t=>t[2]))].sort().join(',')",ctx),'S4,S7');
const result={status:'PASS',renderedUnits:renderChecks,trialFormsCorrectWrongHelp:formChecks,search:true,localNotes:true,exportNotes:true,questionPoolsChecked:questionPools,questionStepSwitch:true,questionAnswerToggle:true,questionShuffle:true,questionPagination:true,kind:'VM logic/markup checks, not visual/browser QA'};
fs.writeFileSync(__dirname+'/viewer-checks.json',JSON.stringify(result,null,2)+'\n');console.log(result);
