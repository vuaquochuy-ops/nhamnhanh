const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test'),crypto=require('node:crypto');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),feedback=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../practice-feedback-2026-10-25/feedback-export.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx'),{REVIEWED_IDS}=require('../src/library/review-scope.js'),{DETAILED_IDS}=require('../src/library/lesson-program.js');
const start=(id,d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
const render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const eqs=h=>Array.from(h.matchAll(/class="as-complete-equation">([^]*?)<\/div>/g),m=>text(m[1]));
const preview=id=>render(V.previewModelState(data,E.initial(id)),data,true);
let detailFacts=0,detailSteps=0,oldSessions=0;
test('all58 nonempty change notes mapped; all23 approved versions and the source bank are preserved',()=>{
 const expected=Object.entries(feedback.notes).filter(([,n])=>n.status!=='approved'&&n.text.trim()).map(([id])=>id);assert.equal(expected.length,58);assert.deepEqual([...REVIEWED_IDS].sort(),expected.sort());
 const approved=Object.entries(feedback.notes).filter(([,n])=>n.status==='approved');assert.equal(approved.length,23);for(const [id,n]of approved){assert.ok(!REVIEWED_IDS.includes(id));assert.equal(V.visualReviewVersion(id),n.reviewVersion,id);assert.equal(V.visualReviewStatus(id,n),'approved',id)}
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))).digest('hex'),'fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32');
 for(const id of REVIEWED_IDS)assert.equal(V.visualReviewVersion(id),id==='S1'?'visual-square-array-v3':id==='S3'?'visual-doubling-trail-v3':id==='S5'?'visual-cube-two-steps-v3':id==='D3'?'visual-remainder-multiple-bar-v3':['D4','D4a','D5','D6','D7'].includes(id)?'visual-division-near-anchor-v4':['D1','D2'].includes(id)?'visual-division-color-clusters-v4':['M8','M9','M10','M11','M12'].includes(id)?'visual-meaningful-products-v3':id==='M5-5'?'visual-m5-5-divide-v5':id==='M5-25'?'visual-m5-25-divide-v4':id==='M6'?'visual-m6-branches-v3':id==='M7'?'visual-m7-branches-v3':id==='M4a'?'visual-m4a-branches-v3':id==='M4'?'visual-m4-ten-plus-one-v3':id==='M3'?'visual-m3-branches-v3':id==='M2'?'visual-m2-array-v4':id==='M1'?'visual-m1-array-v4':id==='C1'?'visual-c1-counters-v3':id==='C12-chain'?'visual-c12-stages-v3':'visual-feedback-v2');assert.equal(E.VERSION,'library-review-v1-20261025');
});
test('subtraction uses signed decomposition for every source example and keeps normal subtraction work',()=>{
 for(const id of ['C5a','C7','C9','C11','C14']){const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)},s=V.previewModelState(d,E.initial(id)),m=V.modelState(d,s),h=render(s,d,true),plan=text(h.match(/<div class="as-plan[^]*?<\/div>/)[0]);
  assert.equal(plan,`−${m.operand} = − ${m.steps.map(n=>n.part).join(' − ')}`);assert.ok(eqs(h).every(e=>e.includes(' − ')));assert.equal(eqs(h).at(-1).split(' = ')[1],String(E.question(d,s).answer));
 }}
});
test('C3/C4 have three distinct questions and no duplicate worked row, including zero gaps and old saves',()=>{
 for(const id of ['C3','C4']){let s=start(id),asked=[];while(!s.solved){const t=E.task(data,s);asked.push(t.expression);s=next(s)}assert.equal(asked.length,3);assert.equal(new Set(eqs(render(s))).size,3);assert.ok(!asked.includes(id==='C3'?'16 + {n1}':'32 − {n1}'));
  const first=next(start(id)),old={...first,values:{n1:first.values.n1}};const restored=E.restore(data,JSON.stringify(old),id);assert.equal(restored.values[id==='C3'?'n3':'n2'],id==='C3'?20:30);assert.equal(E.task(data,restored).id,id==='C3'?'n2':'n3');
 }
});
test('multiplication starts with a mathematically correct full rewrite; scale examples have inline equations',()=>{
 for(const [id,line]of [['M3','23 × 3 = (20 + 3) × 3'],['M4a','27 × 3 = (20 + 7) × 3'],['M6','68 × 7 = (60 + 8) × 7'],['M7','12 × 19 = 12 × (10 + 9)'],['M11','78 × 67 = 78 × (60 + 7)']])assert.ok(text(preview(id)).includes(line),id);
 assert.ok(text(preview('M4')).includes('10 lần 34 × 10 340 + 1 lần nữa 34 × 1 34'));
 for(const id of ['M5-25','M5-5']){const h=preview(id);assert.ok(h.includes('pr-rate-equation'));assert.ok(!h.includes('pr-source'));assert.ok(render(next(start(id))).includes('pr-rate-equation'));}
 assert.ok(preview('M8').includes('rv-whole-track'));assert.ok(!preview('M8').includes('pr-compensation'));
});
const calc=(op,a,b)=>({add:()=>a+b,sub:()=>a-b,mul:()=>a*b,div:()=>a/b,pow:()=>a**b})[op]();
test('293 detailed source facts: all1363 current learning steps have coherent arithmetic, dependencies and safe restore',()=>{
 for(const id of DETAILED_IDS){const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(id,d),guard=0;
  while(!s.solved){assert.ok(guard++<50,id);const t=E.task(d,s);assert.ok(t);const parent=E.question(d,s).nodes.find(n=>n.id===t.id.split('__')[0]);if(parent&&t.id.includes('__'))for(const dep of parent.args.filter(a=>typeof a==='string'))assert.ok(Object.hasOwn(s.values,dep),id+': derived operand shown before '+dep);const args=t.args.map(a=>typeof a==='number'?a:s.values[a]);assert.ok(args.every(Number.isFinite),id+':'+t.id);assert.equal(calc(t.op,...args),t.value,id+':'+t.id);assert.ok(!/[{}…]/.test(E.format(t.expression,s.values)));
   const before=render(s,d);assert.equal(render({...s,input:'999999'},d),before);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),before);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),before);
   if(t.op==='mul'&&t.id.includes('__'))assert.ok(args.every(a=>a<=9)||args.some(a=>/^10*$/.test(String(a))),id+': atomic product too large');
   s=next(s,d);detailSteps++;
  }
  assert.equal(s.values.n1??s.values[E.program(d,s).at(-1).id],id==='S3'||id==='S5'||id==='C1'?E.question(d,s).answer:s.values.n1);
  assert.equal(s.values[E.program(d,s).at(-1).id],E.question(d,s).answer);detailFacts++;
 }}assert.equal(detailFacts,293);assert.equal(detailSteps,1363);
});
test('expression context never reveals digits from an uncomputed compound operand',()=>{
 let s=start('X5a-add'),h=render(s);assert.ok(!text(h).includes('65'));assert.ok(!text(h).includes('585'));
 s=next(s);h=render(s);assert.ok(!text(h).includes('65'));s=next(s);h=render(s);assert.ok(text(h).includes('65'));assert.ok(!text(h).includes('585'));
});
test('old credited source operations are retained and their new internal work is not asked again',()=>{
 for(const id of DETAILED_IDS){const course=data.courses.find(c=>c.id===id),q=course.questions[course.learnIndex];
  for(let i=1;i<q.nodes.length;i++){
   const values=Object.fromEntries(q.nodes.slice(0,i).map(n=>[n.id,n.value])),old={...start(id),values,completion:{[id]:{learn:true}}};let s=E.restore(data,JSON.stringify(old),id);for(const [key,value]of Object.entries(values))assert.equal(s.values[key],value);assert.deepEqual(s.completion,old.completion);
   let guard=0;while(!s.solved&&guard++<50){const t=E.task(data,s);assert.ok(t,id);assert.ok(!Object.keys(values).some(k=>t.id.startsWith(k+'__')),id+': repeated credited work');s=next(s)}assert.ok(s.solved,id);oldSessions++;
  }
  const done={...start(id),values:{final:q.answer},solved:true,completion:{[id]:{learn:true,exam:true}}},restored=E.restore(data,JSON.stringify(done),id);assert.ok(restored.solved);assert.equal(restored.values.final,q.answer);assert.deepEqual(restored.completion,done.completion);assert.ok(!/undefined|NaN/.test(render(restored)));oldSessions++;
 }
});
test('D3 asks for the largest multiple on a bar; five division previews remove only the repeated quotient card',()=>{
 const s=start('D3'),t=E.task(data,s);assert.equal(t.label,'Tìm bội lớn nhất của 6 không vượt 47');assert.ok(!t.expression.includes('k + 1'));assert.ok(!preview('D3').includes('rv-remainder-dots'));assert.ok(preview('D3').includes('pr-division-bar'));assert.ok(preview('D3').includes('pr-split'));
 for(const id of ['D4','D4a','D5','D6','D7']){const h=preview(id);assert.ok(!h.includes('Thương của phần còn lại'));assert.ok(h.includes('pr-division-relations'));let live=start(id);while(E.task(data,live)?.id!=='final')live=E.reduce(data,live,{type:'SUBMIT',answer:E.task(data,live).value});assert.ok(render(live).includes('Thương của phần còn lại'));}
});
test('arrays, cube layers, square areas and root exploration are present without pre-crediting an answer',()=>{
 for(const id of ['M1','M2','D1','D2','S1']){const h=render(start(id));assert.ok(h.includes(['D1','D2'].includes(id)?'division-groups':'rv-dot-grid'));assert.ok(!h.includes('data-model-node'));assert.ok(h.includes(['D1','D2'].includes(id)?'Đếm số ô trong một cụm':id==='S1'?'Thêm một ô mỗi cạnh':'Thêm một hàng'));}
 assert.ok(preview('C1').includes('rv-ten-frame'));assert.ok(preview('S3').includes('power-transition'));assert.ok(preview('S5').includes('pc-floor-grid'));
 for(const id of ['SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square']){const h=preview(id);assert.ok(h.includes('rv-square-area'));assert.ok(h.includes('Hai dải cạnh'));assert.ok(h.includes('rv-area-corner'));}
 for(const id of ['ROOT6-12','ROOT13-19','ROOT20-25','ROOT26-35','ROOT36-50','S9-root']){const h=render(start(id));assert.ok(h.includes('type="range"'));assert.ok(h.includes('rv-root-square'));assert.ok(!h.includes('data-model-node'));}
 const explored=E.reduce(data,start('ROOT6-12'),{type:'EXPLORE_MODEL'});assert.equal(explored.helps,1);assert.equal(explored.hint,0);assert.deepEqual(explored.values,{});let exam=E.reduce(data,E.initial('ROOT6-12'),{type:'START',phase:'exam'});assert.deepEqual(E.reduce(data,exam,{type:'EXPLORE_MODEL'}),exam);
});
test('inverse stays one input and expression diagrams use source shapes; all58 prep pages retain notes',()=>{
 for(const id of ['X1','X3','X4']){let s=start(id);assert.equal(E.program(data,s).length,1);assert.ok(render(s).includes('rv-inverse-bar'));s=next(s);assert.ok(s.solved);assert.equal(eqs(render(s)).length,1);}
 for(const id of ['X6-add','X6-sub','X8-square-root','X8-root-square','X9','T1-times25-root','T1-square-product']){const h=preview(id);assert.ok(h.includes('rv-expression-parts'));assert.ok(h.includes('rv-mini-')||h.includes('rv-square-area'));}
 assert.ok(preview('X7').includes('rv-difference-square'));
 for(const id of REVIEWED_IDS){const h=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:E.initial(id),persist:false,notes:{[id]:{text:'Góp ý giữ nguyên '+id}},setNotes:()=>{},onBack:()=>{}}));assert.ok(h.includes('Góp ý giữ nguyên '+id));assert.ok(!/undefined|NaN/.test(h));}
});
test.after(()=>{fs.writeFileSync(path.resolve(__dirname,process.env.NHAM_FEEDBACK_OUTPUT??'../../practice-feedback-2026-10-25/checks.json'),JSON.stringify({feedbackNotes:82,changedScopes:REVIEWED_IDS,approvedScopesPreserved:23,detailedFacts:detailFacts,detailedSteps:detailSteps,legacySessions:oldSessions,limit:'Automated render/state checks only; browser evidence is recorded separately.'},null,2)+'\n')});
