const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({stdin:{contents:`export {operationContent} from './server/trainingOperationsContent';export {parseArithmetic,evaluate} from './server/trainingArithmetic';export * from './src/training/OperationCatalog';export {OperationPrep} from './src/training/OperationPrep';`,resolveDir:root,loader:'ts'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime','react-native']});
 const m={exports:{}};vm.runInNewContext(built.outputFiles[0].text,{module:m,exports:m.exports,require:id=>require(id==='react-native'?'react-native-web':id),console});
 const {operationContent,parseArithmetic,evaluate,OperationCatalog,OperationPrep,PRACTICE_GROUPS,practiceGroup}=m.exports,items=operationContent.map(c=>c.view);
 let lessons=0,equations=0;
 for(const item of items)for(const method of item.methods){
  for(const lesson of [method.lesson,...method.stages.map(s=>s.lesson)]){
   assert.ok(lesson&&/\d/.test(lesson.prompt),`${item.id}/${method.id}: numeric example required`);assert.ok(lesson.intro.length>10);assert.ok(lesson.steps.length);
   assert.ok(!/(?:^|\s)[abn](?:\s|$)/u.test(lesson.prompt),'No symbolic placeholder in a user example');
   for(const step of lesson.steps){if(!step.calculation)continue;const parts=step.calculation.split(' = ');if(parts.length!==2)continue;const e=parseArithmetic(parts[0]);if(e&&/^\d+$/.test(parts[1])){assert.equal(evaluate(e),Number(parts[1]),`${item.id}: ${step.calculation}`);equations++;}}
   lessons++;
  }
  const html=renderToStaticMarkup(React.createElement(OperationPrep,{item,method,entry:method.stages[0].id,desktop:false,busy:false,guided:false,onEntry(){},onMethod(){},onStart(){}}));
  assert.ok(!html.includes('a + b'));assert.ok(!html.includes('Nhận ra và tự làm'));assert.ok(!html.includes('Tách thao tác rồi làm thẳng'));
  if(method.stages.length===1){assert.ok(!html.includes('Chọn bước'));assert.ok(!html.includes('Bắt đầu bài 1'));assert.ok(html.includes('Bắt đầu luyện'));}
 }
 let total=0;
 for(const group of PRACTICE_GROUPS){const expected=items.filter(i=>practiceGroup(i)===group.id);total+=expected.length;for(const desktop of [false,true]){const html=renderToStaticMarkup(React.createElement(OperationCatalog,{items,group:group.id,desktop,onGroup(){},onChoose(){}}));assert.ok(html.includes(`${expected.length} dạng luyện`));assert.ok(html.includes('role="tablist"'));assert.equal((html.match(/role="tab"/g)||[]).length,5);assert.ok(!html.includes(' = ? = ?'));}}
 assert.equal(total,60);
 for(const id of ['C1','C2','M4']){const i=items.find(x=>x.id===id),method=i.methods[0];console.log(`${id}: ${method.lesson.prompt} → ${method.lesson.steps.map(x=>x.calculation).join(' / ')}`);}
 const c2=items.find(x=>x.id==='C2').methods[0].lesson;assert.equal(c2.prompt,'11 + 2');assert.equal(c2.steps[0].calculation,'1 + 2 = 3');assert.equal(c2.steps[1].calculation,'10 + 3 = 13');
 // Guided recommendations must not turn the visible method/stage buttons into dead controls.
 const p2=items.find(x=>x.id==='P2'),quarter=p2.methods.find(m=>m.id==='percent-25'),threeQuarters=p2.methods.find(m=>m.id==='percent-75');
 let pickedMethod=null,pickedEntry=null;
 const props={item:p2,method:quarter,entry:quarter.stages[0].id,desktop:true,busy:false,guided:true,onEntry:id=>{pickedEntry=id;},onMethod:m=>{pickedMethod=m;},onStart(){}};
 const tree=OperationPrep(props);
 const nodes=[];function walk(n){if(!React.isValidElement(n))return;nodes.push(n);React.Children.forEach(n.props.children,walk);}walk(tree);
 const buttons=nodes.filter(n=>n.props.accessibilityRole==='button');
 assert.ok(buttons.every(n=>n.props.disabled===false),'Visible guided prep buttons must remain usable');
 const methodButtons=buttons.slice(0,p2.methods.length);methodButtons[p2.methods.indexOf(threeQuarters)].props.onPress();assert.equal(pickedMethod.id,'percent-75');
 buttons[p2.methods.length+1].props.onPress();assert.equal(pickedEntry,quarter.stages[1].id);
 const switched=renderToStaticMarkup(React.createElement(OperationPrep,{...props,method:pickedMethod,entry:pickedMethod.stages[0].id,guided:false}));assert.ok(switched.includes('Nhẩm 75%'));assert.ok(switched.includes('Tự chọn nội dung bạn muốn luyện.'));
 const busy=OperationPrep({...props,busy:true});nodes.length=0;walk(busy);assert.ok(nodes.filter(n=>n.props.accessibilityRole==='button').every(n=>n.props.disabled===true));
 console.log('PASS prep selection: guided 25%→75% method button and another stage invoke callbacks; selected lesson changes; busy alone disables controls. Component handler/SSR test, not browser interaction.');
 const completedHtml=renderToStaticMarkup(React.createElement(OperationPrep,{...props,completed:[quarter.stages[0].id]}));assert.ok(completedHtml.includes('practice-stage-passed'));assert.ok(completedHtml.includes('Đã đạt bước này'));assert.ok(completedHtml.includes('Luyện lại bước này'));
 const otherStep=renderToStaticMarkup(React.createElement(OperationPrep,{...props,entry:quarter.stages[1].id,completed:[quarter.stages[0].id]}));assert.ok(otherStep.includes('Đã đạt'));assert.ok(!otherStep.includes('practice-stage-passed'));assert.ok(!otherStep.includes('Luyện lại bước này'));
 const singleItem=items.find(x=>x.id==='C1'),singleMethod=singleItem.methods[0];const singlePassed=renderToStaticMarkup(React.createElement(OperationPrep,{...props,item:singleItem,method:singleMethod,entry:singleMethod.stages[0].id,completed:[singleMethod.stages[0].id]}));assert.ok(singlePassed.includes('Đã đạt bước này'));assert.ok(singlePassed.includes('Luyện lại bước này'));
 const resumedHtml=renderToStaticMarkup(React.createElement(OperationPrep,{...props,resume:{index:9},completed:[quarter.stages[0].id],onResume(){}}));assert.ok(resumedHtml.includes('Tiếp tục · 9/20 câu'));assert.ok(resumedHtml.includes('Làm bài mới từ câu 1'));assert.ok(resumedHtml.includes('Đích của bước này'));assert.ok(!resumedHtml.includes('Luyện lại bước này'),'A saved attempt is primary when available');
 const catalogProgress=renderToStaticMarkup(React.createElement(OperationCatalog,{items,group:'P',desktop:false,onGroup(){},onChoose(){},data:{operationProgress:{P2:{[quarter.id]:[quarter.stages[0].id]}}}}));assert.ok(catalogProgress.includes('Đã đạt 1/'));
 console.log('PASS persistent pass presentation: checkmark/status on completed steps, retry CTA on selected passed step, unpassed selection stays unpassed, single-stage badge.');
 console.log(`PASS concrete presentation: ${lessons} numeric worked examples, ${equations} arithmetic equations checked, 60 items in 5 disjoint tabs, actual catalog/prep SSR, no dummy single-stage path or generic symbolic copy. Not a visual/browser test.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
