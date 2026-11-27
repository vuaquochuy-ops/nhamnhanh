const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{MultiplicationArrayView,arrayDimensions,initialArray}=require('../src/library/MultiplicationArray.jsx');
const render=(rows,cols)=>renderToStaticMarkup(React.createElement(MultiplicationArrayView,{rows,cols,originalRows:6,originalCols:4,onChange:()=>{},onReset:()=>{}}));
function buttons(node,out=[]){if(!node||typeof node!=='object')return out;if(node.type==='button')out.push(node);React.Children.forEach(node.props?.children,child=>buttons(child,out));return out;}
test('M1 starts with24 small cells and an adjacent live total; all row/column combinations have exact cell counts',()=>{
 for(let rows=1;rows<=12;rows++)for(let cols=1;cols<=12;cols++){const h=render(rows,cols);assert.equal((h.match(/data-array-cell="true"/g)||[]).length,rows*cols);assert.ok(h.includes(`<strong>${rows*cols}</strong>`));assert.ok(h.includes(`>${cols} × ${rows} = ${rows*cols}</span>`));assert.ok(h.indexOf('ma-total')>h.indexOf('ma-grid'));assert.ok(h.includes('aria-live="polite"'));}
 assert.ok(!render(6,4).includes('Về ví dụ ban đầu'));assert.ok(render(7,4).includes('Về ví dụ ban đầu'));
});
test('row and column controls change independent dimensions and respect1..12 limits',()=>{
 const changes=[];let resets=0;const props={rows:6,cols:4,originalRows:6,originalCols:4,onChange:(...n)=>changes.push(n),onReset:()=>resets++};
 const byName=Object.fromEntries(buttons(MultiplicationArrayView(props)).map(b=>[b.props['aria-label'],b]));
 for(const name of ['Thêm một hàng','Bớt một hàng','Thêm một cột','Bớt một cột'])byName[name].props.onClick();assert.deepEqual(changes,[[7,4],[5,4],[6,5],[6,3]]);assert.deepEqual(changes.map(([r,c])=>arrayDimensions(r,c).total),[28,20,30,18]);
 for(const [rows,cols,name]of [[1,4,'Bớt một hàng'],[12,4,'Thêm một hàng'],[6,1,'Bớt một cột'],[6,12,'Thêm một cột']]){const b=buttons(MultiplicationArrayView({...props,rows,cols})).find(b=>b.props['aria-label']===name);assert.equal(b.props.disabled,true)}
 const reset=buttons(MultiplicationArrayView({...props,rows:7})).find(b=>b.props.children==='Về ví dụ ban đầu');reset.props.onClick();assert.equal(resets,1);assert.deepEqual(arrayDimensions(0,15),{rows:1,cols:12,total:12});
});
test('M1 and M2 share array behavior; exploration keeps the question, answers, notes and saved state contract',()=>{
 for(const preview of [false,true]){const s=preview?V.previewModelState(data,E.initial('M1')):E.reduce(data,E.initial('M1'),{type:'START',phase:'learn'}),h=renderToStaticMarkup(React.createElement(VisualModel,{data,state:s,preview}));assert.ok(h.includes('multiplication-array'));assert.equal((h.match(/data-array-cell=/g)||[]).length,preview?24:1);assert.ok(h.includes('Thêm một cột'));const changed=E.reduce(data,s,{type:'EXPLORE_MODEL'});assert.deepEqual(changed.values,s.values);assert.equal(E.question(data,changed).prompt,E.question(data,s).prompt);assert.deepEqual(changed.completion,s.completion);}
 const m2=E.reduce(data,E.initial('M2'),{type:'START',phase:'learn'});assert.ok(renderToStaticMarkup(React.createElement(VisualModel,{data,state:m2})).includes('multiplication-array'));assert.equal(V.visualReviewVersion('M1'),'visual-m1-array-v4');assert.equal(V.visualReviewVersion('M2'),'visual-m2-array-v4');
});

test('live exploration starts from1x1 for every M1/M2 fact; reset cannot reveal the source dimensions',()=>{
 for(const course of data.courses.filter(c=>['M1','M2'].includes(c.id)))for(const q of course.questions){assert.deepEqual(initialArray({q,preview:false}),{rows:1,cols:1,total:1});const [cols,rows]=q.prompt.match(/\d+/g).map(Number);assert.deepEqual(initialArray({q,preview:true}),{rows,cols,total:rows*cols});}
 let reset=0;const p={rows:6,cols:4,originalRows:6,originalCols:4,practice:true,onChange:()=>{},onReset:()=>reset++};const tree=MultiplicationArrayView(p),h=renderToStaticMarkup(tree);assert.ok(h.includes('Dựng lại từ 1 ô'));assert.ok(!h.includes('Về ví dụ ban đầu'));assert.ok(h.includes('Tổng hình đang thử'));assert.ok(h.includes('ma-column-label'));assert.ok(h.includes('ma-row-dimension'));assert.ok(h.includes('ma-column-bracket'));buttons(tree).find(b=>typeof b.props.onClick==='function'&&b.props.onClick===p.onReset).props.onClick();assert.equal(reset,1);
});

test('every M2 preview uses its own dimensions while live answers start from one cell and stay uncredited',()=>{
 const course=data.courses.find(c=>c.id==='M2');for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id==='M2'?{...c,learnIndex:index}:c)},s=E.reduce(d,E.initial('M2'),{type:'START',phase:'learn'}),h=renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s})),p=renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:V.previewModelState(d,E.initial('M2')),preview:true}));
  assert.equal((h.match(/data-array-cell=/g)||[]).length,1);assert.ok(h.includes('Tổng hình đang thử'));assert.ok(!h.includes('data-model-node'));assert.ok(!h.includes('Về ví dụ ban đầu'));assert.equal((p.match(/data-array-cell=/g)||[]).length,E.question(d,s).answer);assert.ok(p.includes('ma-row-dimension'));assert.ok(p.includes('ma-column-label'));assert.ok(p.includes('Thêm một cột'));assert.deepEqual(E.restore(d,JSON.stringify(s),'M2').values,{});
 }
});
