const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ts=require('typescript');

const source=fs.readFileSync(path.join(__dirname,'../src/screens/GameScreen.tsx'),'utf8');
const ast=ts.createSourceFile('GameScreen.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let effect;
function find(node){
  if(ts.isCallExpression(node)&&node.expression.getText(ast)==='useEffect'&&node.getText(ast).includes("leftInBackground.current"))effect=node.arguments[0].getText(ast);
  ts.forEachChild(node,find);
}
find(ast);
assert(effect,'solo game background lifecycle effect');
const js=ts.transpileModule(`(${effect})`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;

function scenario(mode,hasProgress,endNowResult,progressAfterMount=false,platform='ios'){
  const calls=[];let handler;
  const run={correct:hasProgress?1:0};
  const ctx={mode,Platform:{OS:platform},leftInBackground:{current:false},
    backgroundAction:{current:{run,endNow:()=>{calls.push('finish');return endNowResult;},
      abandon:reason=>{calls.push('abandon:'+reason);return true;},leave:reason=>calls.push('leave:'+reason)}},
    AppState:{addEventListener:(event,fn)=>{assert.equal(event,'change');handler=fn;return {remove(){}}}}};
  const close=vm.runInNewContext(js,ctx)();
  handler('inactive');assert.deepEqual(calls,[]);
  // Kéo bảng thông báo Android (blur/focus) không được xử lý như chuyển nền.
  handler('blur');handler('focus');assert.deepEqual(calls,[]);
  if(progressAfterMount)run.correct=1;
  handler('background');handler('background');
  close();return calls;
}
assert.deepEqual(scenario('sprint',false,false),['abandon:background','leave:background']);
assert.deepEqual(scenario('blitz',false,false),['abandon:background','leave:background']);
assert.deepEqual(scenario('zen',true,true),['finish']);
assert.deepEqual(scenario('zen',false,true,true),['finish']);
assert.deepEqual(scenario('zen',false,false),['abandon:background','leave:background']);
assert.deepEqual(scenario('zen',true,false),['finish','abandon:background','leave:background']);
for(const mode of ['sprint','blitz'])assert.deepEqual(scenario(mode,false,false,false,'android'),['abandon:background','leave:background']);
assert.deepEqual(scenario('zen',true,true,false,'android'),['finish']);
assert.deepEqual(scenario('zen',false,true,false,'android'),['abandon:background','leave:background']);
console.log('native solo background rule PASS');
