const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx'),{progressiveState}=require('../src/library/progressive-state.js'),{chainStages,chainTaskLabel,ChainExplanation}=require('../src/library/ChainStages.jsx');
const id='C12-chain',start=(d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim(),sections=h=>Array.from(h.matchAll(/<section class="chain-stage [^]*?<\/section>/g),m=>m[0]);
const eqs=h=>Array.from(h.matchAll(/class="as-complete-equation">([^]*?)<\/div>/g),m=>text(m[1]));let facts=0,states=0;
test('worked example is two parent stages with two additions then three subtractions; supplemental guidance is grouped too',()=>{
 const s=V.previewModelState(data,E.initial(id)),h=render(s,data,true),groups=sections(h);assert.equal(groups.length,2);assert.equal(eqs(groups[0]).length,2);assert.equal(eqs(groups[1]).length,3);assert.ok(text(groups[0]).includes('Cộng 270'));assert.ok(text(groups[1]).includes('Trừ 125'));
 assert.ok(text(groups[0]).includes('+270 = +200 +70'));assert.ok(text(groups[1]).includes('−125 = −100 −20 −5'));assert.deepEqual(eqs(h),['329 + 200 = 529','529 + 70 = 599','599 − 100 = 499','499 − 20 = 479','479 − 5 = 474']);assert.ok(!h.includes('<header class="chain-stage-heading"'));
 const explanation=renderToStaticMarkup(React.createElement(ChainExplanation,{c:progressiveState(data,s,true)}));assert.equal((explanation.match(/<strong>/g)||[]).length,2);assert.equal((explanation.match(/<ol/g)||[]).length,3);
});
test('current stage expands, next stage stays a short heading, and completing addition carries599 into subtraction',()=>{
 let s=start(),h=render(s),groups=sections(h);assert.ok(groups[0].includes('data-chain-status="active"'));assert.ok(groups[1].includes('data-chain-status="waiting"'));assert.ok(!groups[1].includes('chain-stage-body'));assert.ok(!groups[1].includes('−100'));assert.equal(chainTaskLabel(progressiveState(data,s)),'Cộng 270: thêm 200');
 s=next(next(s));h=render(s);groups=sections(h);assert.ok(groups[0].includes('data-chain-status="done"'));assert.ok(groups[0].includes('<details class="chain-history">'));assert.ok(!groups[0].includes('<details open'));assert.ok(groups[0].includes('599'));assert.ok(groups[1].includes('data-chain-status="active"'));assert.ok(text(groups[1]).includes('Dùng kết quả bước 1 599'));assert.equal(chainTaskLabel(progressiveState(data,s)),'Trừ 125: bớt 100');
 const p=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:s,persist:false,onBack:()=>{},notes:{},setNotes:()=>{}}));assert.equal((p.match(/role="textbox"/g)||[]).length,1);assert.ok(p.includes('Trừ 125: bớt 100'));
});
test('all42 questions retain their arithmetic and accepted work in the correct parent stage',()=>{
 const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(d);while(true){const c=progressiveState(d,s),g=chainStages(c),h=render(s,d),groups=sections(h);assert.equal(g.length,2);assert.equal(groups.length,2);assert.equal(render({...s,input:'999999'},d),h);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   for(let j=0;j<2;j++){assert.equal(eqs(groups[j]).length,g[j].accepted.length);for(const n of g[j].accepted)assert.ok(groups[j].includes(`data-model-node="${n.id}"`));assert.equal(g[j].done,Object.hasOwn(s.values,g[j].id));}
   const outputs=Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]);assert.equal(new Set(outputs).size,outputs.length);assert.ok(!/NaN|undefined|…/.test(h));states++;if(s.solved)break;s=next(s,d);
  }assert.equal(s.values.n2,E.question(d,s).answer);facts++;
 }assert.equal(facts,42);
});
test('legacy source credits display a whole-operation equation without inventing missing small answers',()=>{
 const old={...start(),values:{n1:599},completion:{[id]:{learn:true}}},s=E.restore(data,JSON.stringify(old),id),h=render(s),groups=sections(h);assert.ok(text(groups[0]).includes('329 + 270 = 599'));assert.ok(!h.includes('…'));assert.ok(!h.includes('data-model-node="n1__1"'));assert.ok(!h.includes('data-model-node="n2__1"'));assert.equal(E.task(data,s).id,'n2__1');assert.deepEqual(s.completion,old.completion);
});
test('compact whole answer never claims parent stages were completed; direct hides memory and other versions stay stable',()=>{
 let s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});s=E.reduce(data,s,{type:'CHOOSE',id:E.task(data,s).options[0].id});assert.equal(E.task(data,s).id,'final');s=next(s);const h=render(s);assert.ok(h.includes('as-direct-result'));assert.ok(!h.includes('data-chain-status="done"'));assert.equal(eqs(h).length,0);s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');
 assert.equal(V.visualReviewVersion(id),'visual-c12-stages-v3');assert.equal(V.visualReviewVersion('C1'),'visual-c1-counters-v3');assert.equal(V.visualReviewVersion('C13'),'visual-add-sub-sequence-v1');
});
test.after(()=>{const out=path.resolve(__dirname,'../../practice-c12-stages-2026-10-25');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({sourceFacts:facts,acceptedStates:states,limit:'Automated render/state checks; browser capture unavailable in Work settings.'},null,2)+'\n')});
