const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{CoursePlayer,LibraryApp}=require('../src/library/App.jsx'),{VisualModel}=require('../src/library/VisualModels.jsx');
const html=(s,d=data)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s}));
const page=(s,d=data)=>renderToStaticMarkup(React.createElement(CoursePlayer,{data:d,id:s.courseId,startingState:s,onBack:()=>{},notes:{},setNotes:()=>{}}));
const start=(id,d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'});
// Selection helper deliberately accepts either valid independent branch.
function next(s,d=data,last=false){const t=E.task(d,s);if(t.role==='select'){const valid=t.options.filter(o=>o.valid);return E.reduce(d,s,{type:'CHOOSE',id:(last?valid.at(-1):valid[0]).id})}return E.reduce(d,s,{type:'SUBMIT',answer:t.role==='multiple'?E.question(d,s).config.b:t.value})}
let states=0,questions=0,routeBoots=0;
function check(s,d=data){const h=html(s,d);assert.ok(!/NaN|undefined|987654321/.test(h),s.courseId);const outputs=[...h.matchAll(/data-model-node="([^"]+)" data-model-status="([^"]+)"[^>]*><span[^>]*>([^<]*)/g)];assert.equal(new Set(outputs.map(m=>m[1])).size,outputs.length,`duplicate ${s.courseId} ${JSON.stringify(s.values)}`);for(const [,id,status,value] of outputs){assert.ok(['done','given'].includes(status));const node=E.program(d,s).find(n=>n.id===id),expected=Object.hasOwn(s.values,id)?s.values[id]:id===E.program(d,s).at(-1).id&&Object.hasOwn(s.values,'final')?s.values.final:status==='given'?node?.value:undefined;assert.equal(value,String(expected),s.courseId+':'+id)}if(E.level(d,s)===3)assert.equal(h,'');else assert.ok(h.includes('data-progressive="true"'));states++;return h}
test('all83 have explicit families and require review after changed renderers',()=>{
 assert.equal(data.courses.length,83);for(const c of data.courses){assert.ok(V.modelKind(c.id),c.id);assert.equal(V.modelStatus(c),'progressive');const n={status:'approved',text:'Giữ góp ý',reviewVersion:'library-v1'};assert.equal(V.visualReviewStatus(c.id,n),'reviewing');assert.equal(n.text,'Giữ góp ý');assert.equal(V.visualReviewStatus(c.id,{...n,reviewVersion:V.visualReviewVersion(c.id)}),'approved')}
 assert.equal(V.visualReviewVersion('C2'),'visual-c2-progressive-v2');
});
test('2932 source facts grow only from accepted values; typing/wrong input/restore cannot add model results',()=>{
 for(const c of data.courses)for(let i=0;i<c.questions.length;i++){
  const d={...data,courses:data.courses.map(x=>x.id===c.id?{...x,learnIndex:i}:x)};let s=start(c.id,d),guard=0;
  while(true){const before=JSON.stringify(s),h=check(s,d);assert.equal(html({...s,input:'987654321'},d),h);const wrong=E.reduce(d,s,{type:'SUBMIT',answer:987654321});assert.equal(html(wrong,d),h);assert.equal(html(E.restore(d,JSON.stringify(s),c.id),d),h);assert.equal(JSON.stringify(s),before);if(s.solved)break;assert.ok(guard++<50,c.id);s=next(s,d)}
  assert.equal(s.values.final??s.values[c.questions[i].nodes.at(-1).id],c.questions[i].answer,c.id);questions++;
 }
 assert.equal(questions,2932);
});
test('all83 keep nearby target, memory card and one worksheet entry; direct has no model and exam starts hidden',()=>{
 for(const c of data.courses){for(const index of [...new Set([0,2,4,6,c.practiceIndices.length-2].filter(i=>i>=0&&i<c.practiceIndices.length))]){
  let s=E.reduce(data,E.initial(c.id),{type:'JUMP',index});let guard=0;
  while(true){const p=page(s);assert.ok(!/NaN|undefined/.test(p));assert.ok(p.includes('lib-task-group'));assert.ok(!p.includes('class="sp-brief"'));assert.ok(p.includes('gm-dock'));const top=p.match(/<div class="gm-top">([\s\S]*?)<\/div>/)[1];assert.ok(!top.includes('<strong>'));
   if(!s.solved&&E.task(data,s).role!=='select'&&!E.task(data,s).options)assert.equal((p.match(/role="textbox"/g)||[]).length,1);
   const target=p.indexOf('class="lib-near-target"');if(target>=0){assert.ok(target<p.indexOf('class="gm-prompt"'));assert.ok(p.includes('Đang giải'))}
   check(s);if(s.solved)break;assert.ok(guard++<50);s=next(s,data,true)
  }
  if(E.level(data,s)>0){const expanded=E.reduce(data,{...s,solved:false},{type:'EXPAND'});check(expanded)}
 }
 let s=E.reduce(data,E.initial(c.id),{type:'START',phase:'exam'});const p=page(s);assert.ok(!p.includes(E.question(data,s).prompt));assert.ok(!p.includes('data-progressive'));s=E.reduce(data,s,{type:'BEGIN'});assert.ok(page(s).includes('gm-dock'));
 }
});
test('preparation shows complete worked examples including dynamic division, ahead of path',()=>{
 for(const c of data.courses){const p=page(E.initial(c.id));assert.ok(p.includes('vm-preview'),c.id);assert.ok(p.indexOf('vm-preview')<p.indexOf('1 · Hiểu cách làm'));const seed=V.previewModelState(data,E.initial(c.id));check(seed);if(c.questions[0].kind==='division'){assert.ok(Number.isFinite(seed.values.factor));assert.ok(Number.isFinite(seed.values.chunk));assert.ok(Number.isFinite(seed.values.left));assert.ok(Number.isFinite(seed.values.tail));assert.ok(html(seed).includes('pr-split'))}}
});
test('division uses the chosen amount and factor, waits for remainder, and never asks its inverse again',()=>{
 let s=E.reduce(data,E.initial('D6'),{type:'JUMP',index:4});const q=E.question(data,s),chunk=q.config.b*3;s=E.reduce(data,s,{type:'SUBMIT',answer:chunk});assert.equal(s.values.factor,3);assert.equal(s.values.left,undefined);let h=html(s);assert.ok(h.replace(/<!--[\s\S]*?-->/g,'').includes('3 ×'));assert.ok(!h.includes('data-model-node="left"'));assert.equal(E.task(data,s).id,'tail');s=next(s);h=html(s);assert.ok(h.includes('data-model-node="left"'));assert.ok(h.includes('data-model-node="tail"'));assert.equal(E.task(data,s).id,'final');check(s);
});
test('expression replaces a completed product where it belongs; both independent orders remain valid',()=>{
 let s=start('X2-add');assert.ok(html(s).includes('8'));assert.ok(!html(s).includes('data-model-node'));s=next(s);assert.ok(html(s).includes('data-model-node="n1"'));assert.ok(!html(s).includes('data-model-node="n2"'));
 for(const reverse of [false,true]){s=E.reduce(data,E.initial('X6-add'),{type:'JUMP',index:2});assert.equal(E.task(data,s).options.filter(o=>o.valid).length,2);while(!s.solved){check(s);s=next(s,data,reverse)}check(s)}
});
test('recall stays short, inverse keeps known whole, and percent reverse never discloses the unknown total',()=>{
 const remember=html(start('S3'));assert.ok(remember.includes('power-transition'));assert.ok(!remember.includes('data-model-node'));
 const inverse=html(start('X3'));assert.ok(inverse.includes('rv-total'));assert.ok(!inverse.includes('data-model-node'));
 const p7=html(start('P7'));assert.ok(!p7.includes('>240<'));assert.ok(!p7.includes('data-model-node'));let s=start('P7');s=next(s);check(s);assert.ok(!html(s).includes('data-model-node="n3"'));
});
test('catalog keeps all83 accessible and old batch URLs filter their original scopes',()=>{
 for(const [search,count] of [['',83],['?batch=1',23],['?batch=2',10],['?batch=ready',33]]){global.location={hash:'',search};const p=renderToStaticMarkup(React.createElement(LibraryApp,{data}));assert.equal((p.match(/class="course-card"/g)||[]).length,count);assert.ok(p.includes('Hiện dần'))}delete global.location;
});
test('all83 boot from existing hash URLs with or without saved work, without clearing stored notes',()=>{
 for(const c of data.courses)for(const saved of [false,true]){
  global.location={hash:'#'+c.id,search:''};let state=next(start(c.id));if(!state.solved)state=E.reduce(data,state,{type:'KEY',key:'9'});
  const raw=JSON.stringify(state),notes=JSON.stringify({[c.id]:{status:'approved',reviewVersion:'library-v1',text:'Giữ ghi chú '+c.id}});
  global.localStorage={getItem:key=>key==='nham-library-feedback-v1'?notes:key==='nham-library-review-v1:'+c.id&&saved?raw:null};
  const p=renderToStaticMarkup(React.createElement(LibraryApp,{data}));assert.ok(!/NaN|undefined/.test(p),c.id);assert.ok(p.includes('data-progressive="true"'),c.id);if(saved){assert.ok(p.includes('gm-dock'));if(!state.solved)assert.ok(p.includes('>9</span>'))}else assert.ok(p.includes('Giữ ghi chú '+c.id));assert.equal(JSON.stringify(state),raw);routeBoots++;
 }
 delete global.location;delete global.localStorage;assert.equal(routeBoots,166);
});
test.after(()=>{fs.writeFileSync(path.resolve(__dirname,process.env.NHAM_PROGRESSIVE_OUTPUT??'../../practice-progressive-all-2026-10-25/checks.json'),JSON.stringify({questions,modelStates:states,courses:83,routeBoots,limit:'React SSR/state verification, not browser visual QA.'},null,2)+'\n')});
