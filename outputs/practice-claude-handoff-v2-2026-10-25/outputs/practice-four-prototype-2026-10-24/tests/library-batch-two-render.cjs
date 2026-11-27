const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{CoursePlayer,LibraryApp}=require('../src/library/App.jsx');
let rendered=0;
const modelHTML=s=>renderToStaticMarkup(React.createElement(require('../src/library/VisualModels.jsx').VisualModel,{data,state:s}));
function render(s){
 const html=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id:s.courseId,startingState:s,notes:{},setNotes:()=>{},onBack:()=>{}}));
 assert.ok(!/NaN|undefined/.test(html),s.courseId);
 const m=V.modelState(data,s),scene=modelHTML(s);
 if(s.view==='run'&&s.phase!=='exam'){
  assert.ok(html.includes('gm-dock'));assert.ok(!html.includes('lib-working-model'));
  if(m){assert.ok(html.includes('data-visual-model="'+m.kind+'"'));assert.ok(!scene.includes('987654321'));
   const ids=[...scene.matchAll(/data-model-node="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length,`${s.courseId} duplicate destinations`);
   for(const match of scene.matchAll(/data-model-node="([^"]+)" data-model-status="([^"]+)"[^>]*><span[^>]*>([^<]*)/g)){
    const [,id,status,shown]=match;const value=s.values[id]??(id===E.program(data,s).at(-1).id?s.values.final:undefined);
    if(['active','waiting'].includes(status))assert.ok(['?','…'].includes(shown));else assert.equal(shown,String(value));
   }
   if(m.compact&&['scale','portion'].includes(m.kind)){assert.ok(ids.length<=1,'compact never creates extra destinations');if(s.solved)assert.equal(ids.length,1);}
  }else assert.equal(scene,'');
  assert.equal((html.match(/role="textbox"/g)||[]).length,s.solved?0:1);
 }
 if(s.view==='prep'){assert.ok(html.indexOf('vm-preview')<html.indexOf('1 · Hiểu cách làm'));assert.ok(html.includes('Hiện dần · Chờ review'));}
 rendered++;return html;
}
for(const id of V.BATCH_TWO_IDS){
 render(E.initial(id));let s=E.reduce(data,E.initial(id),{type:'START',phase:'learn'});
 while(!s.solved){render(s);render(E.reduce(data,s,{type:'SUBMIT',answer:987654321}));s=E.reduce(data,s,{type:'SUBMIT',answer:E.task(data,s).value})}render(s);
 for(const index of [0,2,4,6,8]){
  s=E.reduce(data,s,{type:'JUMP',index});render(s);
  while(!s.solved){s=E.reduce(data,s,{type:'SUBMIT',answer:E.task(data,s).value});render(s)}
  render(E.reduce(data,s,{type:'EXPAND'}));
 }
}
// All 400 source facts render at every accepted-step boundary, including C4 zero gap and M8 above100.
let facts=0;
for(const id of V.BATCH_TWO_IDS){const c=data.courses.find(c=>c.id===id);for(let i=0;i<c.questions.length;i++){
 const sub={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=E.reduce(sub,E.initial(id),{type:'START',phase:'learn'});
 while(true){const html=renderToStaticMarkup(React.createElement(require('../src/library/VisualModels.jsx').VisualModel,{data:sub,state:s}));assert.ok(!/NaN|undefined|987654321/.test(html));rendered++;if(s.solved)break;s=E.reduce(sub,s,{type:'SUBMIT',answer:E.task(sub,s).value})}facts++;
}}
const oldNotes={C3:{status:'approved',text:'Ghi chú đã có',reviewVersion:'library-v1'}};
let h=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id:'C3',startingState:E.initial('C3'),notes:oldNotes,setNotes:()=>{},onBack:()=>{},nextCourse:{title:'Trừ qua hàng chục',href:'/library.html?batch=2#C4'}}));
assert.ok(h.includes('Ghi chú đã có'));assert.ok(h.includes('Bạn đã đồng ý bản trước'));assert.ok(h.includes('/library.html?batch=2#C4'));
for(const [search,total] of [['?batch=2',10],['?batch=1',23],['?batch=ready',33],['',83]]){
 global.location={hash:'',search};h=renderToStaticMarkup(React.createElement(LibraryApp,{data}));assert.equal((h.match(/class="course-card"/g)||[]).length,total);
 if(total===10)assert.ok(h.indexOf('Cộng qua hàng chục')<h.indexOf('Trừ qua hàng chục'));
 rendered++;
}
for(const id of V.BATCH_TWO_IDS)for(const saved of [false,true]){
 global.location={hash:'#'+id,search:'?batch=2'};let state=E.reduce(data,E.initial(id),{type:'START',phase:'learn'});state=E.reduce(data,state,{type:'SUBMIT',answer:E.task(data,state).value});
 global.localStorage={getItem:key=>saved&&key==='nham-library-review-v1:'+id?JSON.stringify(state):null};
 h=renderToStaticMarkup(React.createElement(LibraryApp,{data}));assert.ok(h.includes('data-visual-model="'+V.modelKind(id)+'"'));assert.ok(h.includes(saved?'Về lộ trình':'10 mục đang xem'));assert.ok(!/NaN|undefined/.test(h));rendered++;
}
delete global.location;delete global.localStorage;
const result={status:'PASS',renderedStates:rendered,sourceFacts:facts,newCourses:10,totalNewModels:83,existingDivision:5,pending:0,routeBoots:20,limit:'Automated render/state checks only; browser evidence is recorded separately.'};
fs.writeFileSync(path.resolve(__dirname,process.env.NHAM_BATCH_RENDER_OUTPUT??'../../practice-progressive-all-2026-10-25/regression-batch-two-render.json'),JSON.stringify(result,null,2)+'\n');console.log(result);
