const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({entryPoints:[path.join(root,'src/training/OperationReview.tsx')],bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime','react-native']});
 const m={exports:{}};vm.runInNewContext(built.outputFiles[0].text,{module:m,exports:m.exports,require:id=>require(id==='react-native'?'react-native-web':id),console});
 const {OperationReview,OperationReviewPanel,reviewKind,reviewGroups}=m.exports;
 const base={prompt:'7 + 5',typed:'12',answer:'12',correct:true,qualified:true,timingValid:true,ms:1000,targetMs:1870,steps:['7 + 3 = 10','10 + 2 = 12']};
 const rows=[...Array.from({length:10},()=>({...base})),...Array.from({length:4},()=>({...base,correct:false,qualified:false,typed:'11'})),...Array.from({length:2},()=>({...base,correct:false,qualified:false,typed:null,ms:1870})),...Array.from({length:2},()=>({...base,qualified:false,ms:1870})),{...base,qualified:false,timingValid:false,ms:null},{...base,typed:null,correct:false,qualified:false,timingValid:false,ms:null,assisted:true}];
 assert.deepEqual(JSON.parse(JSON.stringify(reviewGroups(rows).map(g=>[g.kind,g.count]))),[['wrong',4],['timeout',2],['slow',2],['interrupted',1],['assisted',1]]);
 assert.equal(reviewKind(rows[18]),'interrupted');assert.equal(reviewKind(rows[19]),'assisted','Previously assisted unanswered questions are not timeouts');
 assert.equal(reviewKind({...rows[10],timingValid:false,ms:null}),'wrong','Wrong answers stay wrong when the clock is interrupted');
 assert.equal(reviewKind(rows[16]),'slow','At the strict target is still slow');
 const render=(selection=null,expanded=null,data=rows,opened=null)=>renderToStaticMarkup(React.createElement(OperationReviewPanel,{rows:data,selection,expanded,opened,onSelect(){},onExpand(){}}));
 const initial=renderToStaticMarkup(React.createElement(OperationReview,{rows}));assert.ok(initial.includes('Xem lại bài'));assert.ok(initial.includes('Sai: 4 câu'));assert.ok(initial.includes('Hết giờ: 2 câu'));assert.ok(initial.includes('Đúng nhưng chậm: 2 câu'));assert.ok(!initial.includes('practice-review-question'),'No long list before selecting a group');assert.ok(!initial.includes('Xem cách nhẩm'));
 for(const [kind,count] of [['wrong',4],['timeout',2],['slow',2],['interrupted',1],['assisted',1],['all',20]]){
  const html=render(kind);assert.equal((html.match(/data-testid="practice-review-row"/g)||[]).length,count,kind);assert.ok(!html.includes('practice-review-solution'),'Guides stay collapsed');
 }
 const wrong=render('wrong',null,rows,10);assert.ok(wrong.includes('Câu 11'));assert.ok(wrong.includes('Bạn nhập'));assert.ok(wrong.includes('Đáp án đúng'));assert.ok(!wrong.includes('Mốc cần đạt'),'Wrong answer details prioritize answers');
 const timeout=render('timeout',null,rows,14);assert.ok(timeout.includes('Chưa trả lời'));assert.ok(!timeout.includes('Bạn làm'));
 const slow=render('slow',null,rows,16);assert.ok(slow.includes('Bạn làm'));assert.ok(slow.includes('Mốc cần đạt'));assert.ok(slow.includes('1,87s'));assert.ok(!slow.includes('Đáp án đúng'),'Slow detail prioritizes timing');
 assert.ok(render('wrong',10,rows,10).includes('practice-review-solution'));assert.ok(render('wrong',10,rows,10).includes('7 + 3 = 10'));assert.ok(!render('wrong',0,rows,10).includes('practice-review-solution'));
 assert.equal(render(null,null,[]),'','No false success state if review data is absent');
 const perfect=render(null,null,Array.from({length:20},()=>({...base})));assert.ok(perfect.includes('Các câu đều đúng và đủ nhanh'));assert.ok(!perfect.includes('practice-review-question'));
 // Exercise the real tile/select/close handlers without claiming a browser interaction test.
 let selection=null;const tree=()=>OperationReviewPanel({rows,selection,expanded:null,onSelect:k=>{selection=k;},onExpand(){}});
 const find=(node,predicate)=>{if(!React.isValidElement(node))return null;if(predicate(node))return node;for(const child of React.Children.toArray(node.props.children)){const got=find(child,predicate);if(got)return got;}return null;};
 find(tree(),n=>n.props.testID==='practice-review-wrong').props.onPress();assert.equal(selection,'wrong');
 find(tree(),n=>n.props.testID==='practice-review-wrong').props.onPress();assert.equal(selection,null);
 find(tree(),n=>n.props.testID==='practice-review-timeout').props.onPress();assert.equal(selection,'timeout');
 find(tree(),n=>n.props.accessibilityLabel==='Đóng chi tiết câu luyện').props.onPress();assert.equal(selection,null);
 const zero=OperationReviewPanel({rows:rows.slice(16,18),selection:null,expanded:null,onSelect(){},onExpand(){}});assert.equal(find(zero,n=>n.props.testID==='practice-review-wrong').props.disabled,true);
 console.log('PASS review: 20 rows in exclusive categories; summary collapsed by default; category select/toggle/close handlers; compact collapsed rows; single opened question; original question numbers; answer-first wrong/timeout details; timing-first slow details; optional guides; assisted/interrupted cases; perfect round. Actual RNWeb SSR, not visual/browser QA.');
})().catch(e=>{console.error(e);process.exitCode=1;});
