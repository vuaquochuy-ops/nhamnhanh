const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({entryPoints:[path.join(root,'src/training/OperationHub.tsx')],bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime','react-native','react-native-svg']});
 const m={exports:{}};vm.runInNewContext(built.outputFiles[0].text,{module:m,exports:m.exports,require:id=>id==='react-native-svg'?{Text:require('react-native-web').Text}:require(id==='react-native'?'react-native-web':id),console});
 const {OperationHub,operationHubModel}=m.exports;
 const item=(id,title)=>({id,title,group:'Nhân',methods:[{id:'main',stages:[{id:'a',title:'Nhân với 10',example:'n × 10'}]}]});
 const catalog=[item('M4','Nhân 11'),item('M5','Nhân 25'),item('C2','Cộng không nhớ')];
 const saved=(id,skill,index)=>({id,skill,index,phase:'paused',revision:1,stageIndex:0,stages:[{id:'a',title:'Nhân với 10'}],targetGame:'sprint',completed:[]});
 const data={operationCatalog:catalog,catalog:[],suggestions:[],blitzSuggestions:[],operationSaved:[saved('old','C2',0),saved('quarter','M5',1),saved('eleven','M4',9)]};
 const render=(d,desktop=false)=>renderToStaticMarkup(React.createElement(OperationHub,{data:d,desktop,busy:false,onChoose(){},onResume(){},onCatalog(){}}));
 for(const desktop of [false,true]){
  const html=render(data,desktop);
  assert.equal((html.match(/practice-skill-card/g)||[]).length,0,'Saved sessions never replace recommendations');
  assert.ok(html.includes('practice-no-suggestions'));assert.ok(html.includes('Chưa có gợi ý luyện tập lúc này'));
  assert.ok(html.includes('Bài đang luyện'));assert.ok(html.includes('3 bài'));
  assert.ok(!html.includes('34 × 11'));assert.ok(!html.includes('9/20 câu'));
  assert.ok(!html.includes('Tiếp tục từ chỗ'));assert.ok(!html.includes('ĐANG LUYỆN'));
 }
 const goal=(skill,mode)=>({skill,mode,reason:'test',milestones:[],meanMs:null,targetMs:null,stage:null});
 const mixed={...data,operationSuggestions:{sprint:[goal('M4','speed')],blitz:[goal('M4','accuracy')]}};
 const model=operationHubModel(mixed);assert.equal(model.suggestions.length,1);assert.equal(model.suggestions[0].goals.length,2);
 const tower={...data,operationSuggestions:{sprint:[],blitz:[],zen:[{...goal('C2','accuracy'),targetGame:'zen',reason:'2/3 câu sai · Giữ tim và combo.'}]},towerSelection:{unavailableNeeds:[{}]}};
 const towerModel=operationHubModel(tower);assert.equal(towerModel.suggestions[0].goals[0].mode,'zen');const towerHtml=render(tower);assert.ok(towerHtml.includes('Leo Tháp'));assert.ok(towerHtml.includes('Giữ tim và combo'));assert.ok(towerHtml.includes('chưa có bài luyện tương ứng'));
 const html=render(mixed);assert.equal((html.match(/practice-skill-card/g)||[]).length,1);assert.ok(html.includes('Nước Rút'));assert.ok(html.includes('Cháy Não'));assert.ok(!html.includes('ĐANG LUYỆN'));
 const fresh=render({...data,operationSaved:[]});assert.ok(fresh.includes('practice-no-suggestions'));assert.ok(fresh.includes('Tự chọn dạng luyện'));
 assert.ok(!fresh.includes('practice-skill-card'));assert.ok(!fresh.includes('TỰ CHỌN ĐỂ BẮT ĐẦU'));assert.ok(!fresh.includes('Bài đang luyện'));
 const active=data.operationSaved[2],withActive={...mixed,operationSession:active,operationSaved:[...data.operationSaved,active]};
 assert.equal(operationHubModel(withActive).saved.length,3,'Current and archived sessions are deduplicated');
 assert.equal((render(withActive).match(/practice-skill-card/g)||[]).length,1,'Saved progress cannot hide the suggested skill');
 const different={...data,operationSuggestions:{sprint:[goal('M5','accuracy')],blitz:[]}};
 const differentHtml=render(different);assert.ok(differentHtml.includes('246 × 5'));assert.ok(!differentHtml.includes('34 × 11'),'More advanced saved progress must not become the main card');
 assert.equal(operationHubModel({...mixed,operationSuggestions:{sprint:[],blitz:[]},suggestions:[goal('M5','accuracy')]}).suggestions.length,0,'Explicit operation selector output wins over legacy suggestions');
 console.log('PASS actual hub SSR: suggestions stay primary with saved/active sessions; one skill with two mode tags; all saved sessions secondary; empty output stays honest without static or resume recommendations. Mobile/desktop branches; not visual/browser verification.');
})().catch(e=>{console.error(e);process.exitCode=1;});
