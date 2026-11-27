const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
const root=path.join(__dirname,'..');
const mocks={
 'src/audio/haptics':`export const haptic=()=>{};`,
 'src/audio/sounds':`export const play=()=>{};`,
 'src/audio/feedback':`export const answerFeedback=x=>__ctx.feedback.push(x),failureFeedback=()=>{};`,
 'src/account/api':`export const api=async()=>({});`,
 'src/engine/engagement':`export const inputDiagnostic=()=>{};`,
 'src/pencil/native':`export const PencilCanvas='PencilCanvas',pencilAvailable=true;export const preparePencil=()=>new Promise((resolve,reject)=>{__ctx.modelRequests++;__ctx.resolveModel=resolve;__ctx.rejectModel=reject;});`,
 'src/account/track':`export const trackEngagement=()=>{};export const trackSkills=()=>{};export function beginPlay(){return {playId:'pencil-test',firstInput(){__ctx.first++},present(){},answer(){},finish(){},quit(){}};}`,
};
const built=await esbuild.build({stdin:{contents:"export {useGame} from './src/engine/useGame';export {PencilAnswer} from './src/pencil/PencilAnswer';export {numericInk,completeWrittenAnswer} from './src/pencil/recognition';export {usePencilPreference,choosePencilMode} from './src/pencil/preference';export {pencilControlLayout} from './src/pencil/layout';export {COUNTDOWN_FROM,COUNTDOWN_STEP_MS} from './src/engine/modes';export {useAttempt} from './src/hocHanh/useAttempt';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[require('./localizationLegacyMock.cjs'),{name:'pencil-fixture',setup(b){
 b.onResolve({filter:/^(react|react-native|react-native-svg|react\/jsx-runtime|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'fixture'}));
 b.onResolve({filter:/^\./},a=>{const name=path.resolve(path.dirname(a.importer),a.path).replace(/\.(tsx?|jsx?)$/,'').slice(root.length+1);return mocks[name]?{path:name,namespace:'fixture'}:null;});
 b.onLoad({filter:/.*/,namespace:'fixture'},a=>({loader:'js',contents:mocks[a.path]??(a.path==='react-native-svg'?`export default 'Svg';export const Path='Path';`:a.path==='react'?`export const {useRef,useState,useReducer,useEffect,useCallback,useSyncExternalStore}=__ctx.hooks;`:a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx;`:a.path.includes('async-storage')?`export default {getItem:async()=>null,setItem:async()=>{}};`:`export const Platform={OS:'ios'};export const AppState=__ctx.app,Pressable='Pressable',Text='Text',View='View';export const StyleSheet={create:x=>x};`)}));
 }}]});
function mount(which,initial){
 let now=1e6,serial=0,cursor=0,effects=[],dirty=false,output,props=initial;const slots=[],timers=new Map(),listeners=new Set();
 const ctx={feedback:[],first:0,modelRequests:0,app:{currentState:'active',addEventListener:(_t,fn)=>{listeners.add(fn);return{remove:()=>listeners.delete(fn)};}}};
 const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 const state=initial=>{const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return[slots[i],v=>{const next=typeof v==='function'?v(slots[i]):v;if(next!==slots[i]){slots[i]=next;dirty=true;}}];};
 ctx.hooks={useState:state,useReducer:(fn,v)=>{const[x,set]=state(v);return[x,a=>set(y=>fn(y,a))];},useRef:v=>{const i=cursor++;return slots[i]??(slots[i]={current:v});},useEffect:(fn,deps)=>{const i=cursor++;if(equal(slots[i]?.deps,deps))return;slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());},useCallback:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps))slots[i]={deps,fn};return slots[i].fn;},useSyncExternalStore:(_s,get)=>{cursor++;return get();}};
 class Clock extends Date{static now(){return now}}
 const sandbox={module:{exports:{}},exports:null,__ctx:ctx,Date:Clock,performance:{now:()=>now,timeOrigin:0},console,setTimeout:(fn,ms)=>{const i=++serial;timers.set(i,{fn,at:now+ms});return i;},clearTimeout:i=>timers.delete(i),setInterval:(fn,ms)=>{const i=++serial;timers.set(i,{fn,at:now+ms,period:ms});return i;},clearInterval:i=>timers.delete(i)};sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);const api=sandbox.module.exports;
 let result;
 function render(){for(let n=0;n<12;n++){dirty=false;cursor=0;effects=[];output=which==='game'?api.useGame(props.mode,r=>result=r,42):which==='attempt'?api.useAttempt(props.ticket,r=>result=r):which==='preference'?api.usePencilPreference():api.PencilAnswer(props);effects.forEach(f=>f());if(!dirty)return output;}throw Error('render loop');}
 function advance(ms,dispatch=true){const end=now+ms;if(dispatch)for(;;){const due=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;const[i,t]=due;now=t.at;if(t.period)t.at+=t.period;else timers.delete(i);t.fn();render();}now=end;render();}
 function hosts(node,type,out=[]){if(!node)return out;if(Array.isArray(node)){node.forEach(x=>hosts(x,type,out));return out;}if(typeof node==='object'){if(node.type===type)out.push(node.props);hosts(node.props?.children,type,out);}return out;}
 render();return{api,ctx,get:()=>output,result:()=>result,render,advance,set:p=>{props={...props,...p};render();},hosts:type=>hosts(output,type),close(){slots.forEach(s=>s?.cleanup?.());},background(v){ctx.app.currentState=v;listeners.forEach(f=>f(v));render();}};
}
const pure=mount('game',{mode:'sprint'}).api;
assert.equal(pure.numericInk('５ ６'),'56');for(const text of ['O','l','5.6','-56','5/6','', '56?'])assert.equal(pure.numericInk(text),null,text);
assert.equal(pure.completeWrittenAnswer('5',2),null);assert.equal(pure.completeWrittenAnswer('567',2),'567','Extra digits are never truncated to the correct prefix');
assert.equal(pure.completeWrittenAnswer('85',3),'85','Short wrong answers are complete for three-digit questions');assert.equal(pure.completeWrittenAnswer('1',4),'1');
for(const mode of ['sprint','blitz','zen']){
 const h=mount('game',{mode});h.get().submitWritten('56',{version:0});assert.equal(h.get().run.correct,0);
 h.advance(pure.COUNTDOWN_FROM*pure.COUNTDOWN_STEP_MS);let g=h.get();const answer=String(g.run.question.answer),version=g.inputVersion;
 g.submitWritten('O',{version});if(answer.length<=2)g.submitWritten(answer.slice(0,-1),{version});assert.equal(h.get().log.length,0);
 h.advance(300);g=h.get();g.beginWritten({version});g.submitWritten(answer,{version});h.render();assert.equal(h.get().run.correct,1);assert.equal(h.get().log[0].ms,300,'Recognition latency stays in the actual game clock');
 const count=h.get().log.length;h.get().submitWritten(answer,{version});h.render();assert.equal(h.get().log.length,count,'Old question result discarded');
 g=h.get();const text=String(g.run.question.answer)+'9';g.submitWritten(text,{version:g.inputVersion});h.render();assert.equal(h.get().log.at(-1).typed,Number(text));assert.equal(h.get().log.at(-1).correct,false,'Longer answer must be wrong, never accept its prefix');
 if(mode==='zen'){
  g=h.get();const v=g.inputVersion,value=String(g.run.question.answer);h.advance(g.questionBudgetMs+10,false);h.get().submitWritten(value,{version:v});h.render();assert.equal(h.get().run.correct,1);assert.equal(h.get().log.at(-1).timedOut,true);
 }
 h.close();
}
let answers=[],begins=[];
const h=mount('view',{version:4,answerLength:2,enabled:true,onAnswer:(...a)=>answers.push(a),onBegin:a=>begins.push(a)});
const clearButton=()=>h.hosts('Pressable').find(p=>p.testID==='pencil-clear');
assert.equal(clearButton().disabled,true,'Empty canvas has a dim disabled eraser');
assert.equal(clearButton().accessibilityLabel,'Xoá nét viết');
for(const font of [24,48,64,80]){const l=pure.pencilControlLayout(font);assert.equal(l.buttonTop-(l.equalsTop+l.lineHeight),16);assert.equal(l.buttonSize,64);assert(l.statusTop>=l.buttonTop+l.buttonSize+8);assert(l.height>=l.statusTop+34);}
let stopped=0;clearButton().onPressIn({stopPropagation(){stopped++}});clearButton().onTouchStart({stopPropagation(){stopped++}});assert.equal(stopped,2,'Eraser consumes touch start');
const event=(revision,text='56',version=4,clearVersion=0,status='recognized')=>({nativeEvent:{revision,text,version,clearVersion,status}});
let canvas=h.hosts('PencilCanvas')[0];canvas.onInk(event(2));h.render();assert.equal(clearButton().disabled,false,'Ink enables eraser');canvas.onRecognition(event(1));assert.equal(answers.length,0,'New stroke invalidates earlier recognition');
canvas.onRecognition(event(2,'5'));assert.equal(answers.length,0);canvas.onRecognition(event(2));canvas.onRecognition(event(2));assert.equal(answers.length,1,'One answer per drawing revision');
h.set({version:5});canvas=h.hosts('PencilCanvas')[0];canvas.onRecognition(event(3,'56'));assert.equal(answers.length,1);
canvas.onRecognition(event(4,'56',5));assert.equal(answers.length,2);
h.hosts('Pressable')[0].onPress();h.render();assert.equal(clearButton().disabled,true);canvas=h.hosts('PencilCanvas')[0];canvas.onRecognition(event(5,'56',5));assert.equal(answers.length,2,'Clear immediately invalidates queued native events');
canvas.onInk(event(6,'',5,1));canvas.onRecognition(event(6,'56',5,1));assert.equal(answers.length,3);
h.background('background');canvas.onRecognition(event(7,'56',5,1));assert.equal(answers.length,3);
h.background('active');h.set({enabled:false});canvas=h.hosts('PencilCanvas')[0];canvas.onRecognition(event(8,'56',5,3));assert.equal(answers.length,3);
h.set({enabled:true});canvas=h.hosts('PencilCanvas')[0];h.close();canvas.onRecognition(event(9,'56',5,3));assert.equal(answers.length,3,'Unmount discards callbacks');
let tapBegins=0;
const tap=mount('view',{version:30,answerLength:2,enabled:true,onAnswer:()=>{throw Error('Clearing must not grade')},onBegin:()=>{tapBegins++}});
let tc=tap.hosts('PencilCanvas')[0];tc.onInk(event(1,'',30));tap.render();assert.equal(tap.hosts('Pressable')[0].disabled,false);
tc.onInk(event(3,'',30,0,'cleared'));tap.render();assert.equal(tap.hosts('Pressable')[0].disabled,true);assert.equal(tapBegins,1,'Native clear must not count as starting an answer');tc.onRecognition(event(2,'56',30));tap.close();
// Hint belongs to the writing paper, while statuses stay under the eraser.
let uiBegins=0,uiAnswers=[];
const ui=mount('view',{version:40,answerLength:2,enabled:true,onAnswer:v=>uiAnswers.push(v),onBegin:()=>{uiBegins++}});
const hint=()=>ui.hosts('Text').find(p=>p.testID==='pencil-hint');
const message=()=>ui.hosts('Text').find(p=>p.testID==='pencil-status').children;
const eraser=()=>ui.hosts('Pressable').find(p=>p.testID==='pencil-clear');
assert.equal(hint().children,'Viết ở đây');assert.equal(hint().pointerEvents,'none');assert.equal(message(),'');
const paper=ui.hosts('View').find(v=>Array.isArray(v.children)&&v.children.some(c=>c?.type==='PencilCanvas'));
assert(paper.children.some(c=>c?.props?.testID==='pencil-hint'),'Hint is inside the canvas paper');
const positions=pure.pencilControlLayout(64);assert(positions.hintBottom>positions.baselineBottom);assert(positions.hintBottom<positions.paperHeight);
let uc=ui.hosts('PencilCanvas')[0],rev=0;
for(let i=0;i<5;i++){
 uc.onInk(event(++rev,'',40,0,'writing'));ui.render();assert.equal(hint(),undefined);assert.equal(message(),'');
 uc.onInk(event(++rev,'',40,0,'recognizing'));ui.render();assert.equal(message(),'Đang nhận dạng…');assert.equal(hint(),undefined);
 uc.onRecognition(event(rev,'?',40,0,'unreadable'));ui.render();assert(hint());assert.equal(eraser().disabled,true);assert.equal(message(),'Chưa đọc được · viết lại nhé');
 assert.equal(ui.hosts('PencilCanvas')[0].clearVersion,0,'Unreadable must never send a JS clear');
 uc.onInk(event(++rev,'',40,0,'writing'));ui.render();assert.equal(hint(),undefined);assert.equal(eraser().disabled,false);
 ui.advance(2000);assert.equal(ui.hosts('PencilCanvas')[0].clearVersion,0,'No delayed clear may wipe the retry');
}
assert.equal(uiBegins,10,'Recognizing and unreadable must not count as tool-down');assert.deepEqual(uiAnswers,[]);
// Clear requested mid-stroke stays non-empty until native acknowledges tool-up.
eraser().onPress();ui.render();assert.equal(hint(),undefined);assert.equal(ui.hosts('PencilCanvas')[0].clearVersion,1);
uc=ui.hosts('PencilCanvas')[0];uc.onInk(event(++rev,'',40,1,'cleared'));ui.render();assert(hint());assert.equal(message(),'Đã xóa · viết lại');assert.equal(uiBegins,10);
uc.onInk(event(++rev,'',40,1,'writing'));ui.render();ui.set({version:41});assert.equal(hint(),undefined,'A changed question must not show the hint over an ongoing physical stroke');
uc=ui.hosts('PencilCanvas')[0];uc.onInk(event(++rev,'',41,1,'reset'));ui.render();assert(hint());assert.equal(message(),'');assert.equal(uiBegins,11);
uc.onInk(event(++rev,'',41,1,'writing'));uc.onInk(event(++rev,'',41,1,'recognizing'));uc.onRecognition(event(rev,'',41,1,'error'));ui.render();assert.equal(hint(),undefined,'System errors retain ink');assert.equal(eraser().disabled,false);
ui.set({enabled:false});assert.equal(hint(),undefined);ui.close();
// Native reports pending while incomplete 3+ digit answers wait until 1500ms pen-up.
// Final recognized events still submit short wrong answers without padding.
// Unreadable events already cleared natively at tool-up must not issue a
// delayed JS clear that could wipe the next drawing; system errors retain ink.
let longAnswers=[];
const long=mount('view',{version:12,answerLength:3,enabled:true,onAnswer:v=>longAnswers.push(v),onBegin:()=>{}});
let lc=long.hosts('PencilCanvas')[0];assert.equal(lc.settleMs,450);
assert.equal(lc.completionDigitCount,3);
lc.onInk(event(1,'',12));lc.onRecognition(event(1,'85',12,0,'pending'));long.render();assert.deepEqual(longAnswers,[],'Pending incomplete ink is not graded');
assert(long.hosts('Text').some(p=>p.children==='Đang đọc: 85 · viết tiếp'));
long.advance(1050);assert.deepEqual(longAnswers,[],'Native owns the deadline; no competing JS submission timer');
lc.onRecognition(event(1,'85',12));long.render();assert.deepEqual(longAnswers,['85'],'Final native event submits short wrong answer once');
lc.onRecognition(event(1,'85',12));assert.equal(longAnswers.length,1);
long.set({version:13});lc=long.hosts('PencilCanvas')[0];lc.onInk(event(2,'',13));lc.onRecognition(event(2,'cf',13,0,'unreadable'));long.render();
assert.equal(long.hosts('PencilCanvas')[0].clearVersion,0,'No deferred clear after native unreadable event');
assert(long.hosts('Text').some(p=>p.children==='Chưa đọc được · viết lại nhé'));assert.equal(longAnswers.length,1);
lc.onInk(event(4,'',13));lc.onRecognition(event(2,'cf',13,0,'unreadable'));long.render();assert(!long.hosts('Text').some(p=>p.children==='Chưa đọc được · viết lại nhé'),'Old failure cannot interrupt new ink');
lc.onRecognition(event(4,'156',13));long.render();assert.deepEqual(longAnswers,['85','156']);
long.set({version:14});lc=long.hosts('PencilCanvas')[0];lc.onRecognition(event(5,'',14,0,'error'));long.render();assert.equal(long.hosts('PencilCanvas')[0].clearVersion,0);assert.equal(longAnswers.length,2);
long.set({answerLength:2});assert.equal(long.hosts('PencilCanvas')[0].settleMs,240);assert.equal(long.hosts('PencilCanvas')[0].completionDigitCount,0);lc=long.hosts('PencilCanvas')[0];lc.onRecognition(event(6,'1',14));assert.equal(longAnswers.length,2,'Two-digit rule still waits for the second digit');long.close();
let continued=[];
const pause=mount('view',{version:20,answerLength:3,enabled:true,onAnswer:v=>continued.push(v),onBegin:()=>{}});
let pc=pause.hosts('PencilCanvas')[0];pc.onInk(event(1,'',20));pc.onRecognition(event(1,'1',20,0,'pending'));pause.render();
pause.advance(700);pc.onInk(event(2,'',20));pause.render();assert(!pause.hosts('Text').some(p=>p.children==='Đang đọc: 1 · viết tiếp'),'New ink clears pending status');
pc.onRecognition(event(1,'1',20));assert.deepEqual(continued,[],'Old pending number cannot grade after writing resumes');
pc.onRecognition(event(2,'156',20));pause.render();assert.deepEqual(continued,['156'],'Enough digits grade immediately on final recognition');
pause.set({version:21});pc=pause.hosts('PencilCanvas')[0];pc.onRecognition(event(3,'1',21,0,'pending'));pause.render();
pause.set({version:22});pc=pause.hosts('PencilCanvas')[0];pc.onRecognition(event(3,'1',21));assert.equal(continued.length,1,'Question change rejects pending answer');
pc.onRecognition(event(4,'85',22,0,'pending'));pause.render();pause.hosts('Pressable')[0].onPress();pause.render();pc=pause.hosts('PencilCanvas')[0];pc.onRecognition(event(4,'85',22));assert.equal(continued.length,1,'Manual clear rejects pending answer');
pc.onInk(event(5,'',22,1));pc.onRecognition(event(5,'1',22,1,'pending'));pause.render();pause.background('background');pc.onRecognition(event(5,'1',22,1));assert.equal(continued.length,1,'Background rejects pending answer');
pause.background('active');pc=pause.hosts('PencilCanvas')[0];pc.onInk(event(6,'',22,3));pc.onRecognition(event(6,'1',22,3,'pending'));pause.set({enabled:false});pc=pause.hosts('PencilCanvas')[0];pc.onRecognition(event(6,'1',22,3));assert.equal(continued.length,1,'Disabled input rejects pending answer');
pause.set({enabled:true});pc=pause.hosts('PencilCanvas')[0];pc.onRecognition(event(7,'85',22,3,'pending'));pause.close();pc.onRecognition(event(7,'85',22,3));assert.equal(continued.length,1,'Unmount rejects pending answer');
const gameLong=mount('game',{mode:'blitz'});gameLong.advance(pure.COUNTDOWN_FROM*pure.COUNTDOWN_STEP_MS);
for(let n=0;n<120&&String(gameLong.get().run.question.answer).length<3;n++){const g=gameLong.get();g.submitWritten(String(g.run.question.answer),{version:g.inputVersion});gameLong.render();}
assert(String(gameLong.get().run.question.answer).length>=3,'Fixture reaches a real three-digit question');
let gl=gameLong.get();const countLong=gl.log.length;gl.submitWritten('1',{version:gl.inputVersion});gameLong.render();assert.equal(gameLong.get().log.length,countLong+1);assert.equal(gameLong.get().log.at(-1).typed,1);assert.equal(gameLong.get().log.at(-1).correct,false);gameLong.close();
const late=mount('game',{mode:'blitz'});late.advance(pure.COUNTDOWN_FROM*pure.COUNTDOWN_STEP_MS);const lastVersion=late.get().inputVersion;late.advance(late.get().config.durationMs+1,false);late.get().submitWritten('1',{version:lastVersion});late.render();assert.equal(late.get().log.length,0,'Pending ink cannot bypass the actual game deadline');late.close();
// Học Hành (QA 40 #6): đáp án viết nộp nguyên số một lần qua useAttempt.submitWritten, chặn câu cũ/chữ không phải số.
{const cfg=JSON.parse(require('node:fs').readFileSync(path.join(__dirname,'hocHanh/config.json'),'utf8')),level=cfg.levels[0];
 const hh=mount('attempt',{ticket:{ticketId:'a'.repeat(32),seed:7,N:20,levelNo:1,configVersion:cfg.version,level,issuedAt:0,attemptNo:1}});
 hh.get().submitWritten('5',{version:0});assert.equal(hh.get().rows.length,0,'No written answer before the countdown ends');
 hh.advance(3500);hh.advance(300);let a=hh.get();const first=String(a.question.answer),v1=a.inputVersion;
 a.submitWritten('O',{version:v1});hh.render();assert.equal(hh.get().rows.length,0,'Non-numeric ink is ignored');
 a.submitWritten(first,{version:v1});hh.render();a=hh.get();assert.equal(a.rows.length,1);assert.equal(a.rows[0].typed,first);assert.equal(a.rows[0].action,'answer');
 a.submitWritten(first,{version:v1});hh.render();assert.equal(hh.get().rows.length,1,'Stale version cannot answer the next question');
 hh.advance(300);a=hh.get();const long=String(a.question.answer)+'7';a.submitWritten(long,{version:a.inputVersion});hh.render();assert.equal(hh.get().rows[1].typed,long,'Extra digits are kept, never truncated');
 hh.close();}
const pref=mount('preference',{});assert.equal(pref.get().mode,'keys');const pending=pref.api.choosePencilMode('pencil');pref.render();assert.equal(pref.get().preparing,true);assert.equal(pref.get().mode,'keys');
await pref.api.choosePencilMode('keys');pref.render();assert.equal(pref.get().preparing,false,'Cancel model preparation leaves keys usable immediately');
pref.ctx.resolveModel();await pending;pref.render();assert.equal(pref.get().mode,'keys','Late download must not override explicit keypad choice');
await pref.api.choosePencilMode('pencil');pref.render();assert.equal(pref.get().ready,true);assert.equal(pref.get().mode,'pencil');assert.equal(pref.ctx.modelRequests,1,'Downloaded model reused');pref.close();
console.log('PASS: independent numeric recognition, atomic answers, identical penalties and timing, stale/duplicate/clear/background/unmount guards in actual hook and component.');
})().catch(e=>{console.error(e);process.exitCode=1;});
