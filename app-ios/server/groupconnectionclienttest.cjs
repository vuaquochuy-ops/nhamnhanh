const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const esbuild = require('esbuild');
const repo = path.join(__dirname, '..');

async function bundleHook() {
  return esbuild.build({stdin:{contents:"export {useGroup} from './src/net/useGroup';export {GroupScreen} from './src/screens/GroupScreen';",resolveDir:repo,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[{
    name:'group-connection-host',setup(b){
      b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|react-native-safe-area-context|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'host'}));
      const screenMocks={
        '../native/useAndroidBack':'export const useAndroidBackAction=()=>{};',
        '../group/GroupLobbyNative':'export const GroupLobbyNative="GroupLobbyNative",NativeLobbyCountdown="NativeLobbyCountdown";',
        '../components/useNativeMotion':'export const nativeReduceMotion=()=>false;',
        '../group/GroupLobbyWeb':'export const GroupLobbyWeb="GroupLobbyWeb";',
        '../group/GroupLobbyParts':'export const ResultGroupRoster="ResultGroupRoster";',
        '../group/GroupInviteLanding':'export const GroupInviteLanding="GroupInviteLanding";',
        '../components/SafariNote':'export const SafariNoteCard="SafariNoteCard";',
        '../account/browserEscape':'export const escapeArrival=null;',
        '../safety/PlayerSafety':'export const PlayerSafety="PlayerSafety";',
        '../i18n/core':'export const localeTag=()=>"vi-VN";',
        '../i18n/ui':'export const Pressable="Pressable",Text="Text",TextInput="TextInput";',
        '../components/layout':'export const useIsDesktop=()=>false,useDesktopSize=()=>({roomy:false});',
        '../components/questionTypography':'export const questionScale=()=>1;',
        '../components/useKeyboardKeys':'export const useKeyboardKeys=()=>{};',
        '../components/live':'export const useTick=()=>{};',
        '../settings':'export const loadName=async()=>"An",saveName=async()=>{};',
        '../theme':'export const colors={};',
        '../audio/useMusicScene':'export const useMusicScene=()=>{};',
        '../engine/groupSession':'export const groupPersonal=()=>({cta:"Đấu tiếp",text:""});',
        '../native/NativeChrome':'export const NativeTopBar="NativeTopBar",nativeCard={};'
      };
      for(const name of ['GroupSessionThrone','GroupInvite','GroupResults','GroupOvertake','GroupTimeoutSmash'])screenMocks['../group/'+name]=`export const ${name}="${name}";`;
      for(const name of ['QuestionBoard','AudioToggle','PlaySurface','NumPad','Countdown','HeatBackground','Celebration','NqNote','GridPaper'])screenMocks['../components/'+name]=`export const ${name}="${name}";`;
      screenMocks['../components/ResearchCard']='export const SurveyA="SurveyA",Feedback="Feedback";';
      b.onResolve({filter:/^\./},a=>a.importer.endsWith('/screens/GroupScreen.tsx')&&screenMocks[a.path]?{path:a.path,namespace:'screen'}:null);
      b.onLoad({filter:/.*/,namespace:'screen'},a=>({loader:'js',contents:screenMocks[a.path]}));
      const mocks={
        'src/account/api':"export const api=()=>__ctx.ticket();",
        'src/debug':"export const isOff=()=>false;",
        'src/group/telemetry':"export const groupFlow=(...a)=>__ctx.events.push(a);",
        'src/account/track':"export const track=()=>{},trackResultView=()=>{},trackResultAction=()=>{},setPlayIntent=()=>{};export const beginGroupPlay=async()=>null;",
        'src/audio/feedback':"export const answerFeedback=()=>{},failureFeedback=()=>{};",
        'src/audio/sounds':"export const play=()=>{};",
        'src/audio/haptics':"export const haptic=()=>{};",
        'src/engine/useGame':"export const applyKey=()=>({input:'',submit:null});",
        'src/net/serverUrl':"export const serverUrl=()=>'ws://test';"
      };
      b.onResolve({filter:/^\./},a=>{const name=path.relative(repo,path.resolve(path.dirname(a.importer),a.path)).replace(/\.(tsx?|jsx?)$/,'');return mocks[name]?{path:name,namespace:'host'}:null;});
      b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react'?"export const forwardRef=f=>f;export const {useRef,useState,useEffect,useSyncExternalStore,useCallback}=__ctx.hooks;":a.path==='react/jsx-runtime'?"export const jsx=(type,props,key)=>({type,props,key}),jsxs=jsx,Fragment='Fragment';":a.path==='react-native'?"export const Platform={OS:'ios'},View='View',Pressable='Pressable',Text='Text',TextInput='TextInput',ScrollView='ScrollView',Modal='Modal',StyleSheet={create:x=>x};":a.path==='react-native-safe-area-context'?"export const SafeAreaView='SafeAreaView';":a.path.startsWith('@react-native')?"export default {getItem:k=>__ctx.read(k),setItem:async(k,v)=>{__ctx.store.set(k,v);},removeItem:async k=>{__ctx.store.delete(k);}};":mocks[a.path]}));
    }
  }]});
}
function host(code, options={}) {
  let now=100000, seq=0, cursor=0, name='An', closed=false;
  const slots=[],effects=[],timers=new Map(),sockets=[],events=[],store=new Map(Object.entries(options.storage??{}));
  const hooks={
    useCallback(fn){cursor++;return fn;},
    useRef(value){const i=cursor++;if(!(i in slots))slots[i]={current:value};return slots[i];},
    useState(value){const i=cursor++;if(!(i in slots))slots[i]=typeof value==='function'?value():value;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v;}];},
    useEffect(fn,deps){const i=cursor++,old=slots[i];if(old&&deps.length===old.deps.length&&deps.every((d,j)=>d===old.deps[j]))return;old?.cleanup?.();slots[i]={deps};effects.push(()=>{slots[i].cleanup=fn();});}
  };
  class WS {
    static OPEN=1;
    readyState=0;sent=[];
    constructor(){sockets.push(this);}
    send(text){assert.equal(this.readyState,1);this.sent.push(JSON.parse(text));}
    close(){if(this.readyState===3)return;this.readyState=3;this.onclose?.({code:1000});}
    drop(code=1006){this.readyState=3;this.onclose?.({code});}
    async open(){this.readyState=1;await this.onopen?.();}
    message(m){this.onmessage?.({data:JSON.stringify(m)});}
  }
  class Clock extends Date {static now(){return now;}}
  const ctx={hooks,sockets,events,store,ticket:options.ticket??(async()=>({ticket:'safe'})),read:options.read??(async k=>store.get(k)??null)};
  const box={module:{exports:{}},exports:null,__ctx:ctx,console,Math,Date:Clock,WebSocket:WS,
    setTimeout(fn,ms){const id=++seq;timers.set(id,{fn,at:now+ms});return id;},clearTimeout(id){timers.delete(id);}};
  box.exports=box.module.exports;vm.runInNewContext(code,box);
  const h={sockets,store,events,timers,
    render(){assert(!closed);cursor=0;h.g=options.screen?box.module.exports.GroupScreen({onExit:()=>{},inviteCode:options.inviteCode}):box.module.exports.useGroup(name);while(effects.length)effects.shift()();return h.g;},
    rename(v){name=v;h.render();},
    async flush(){for(let i=0;i<8;i++)await Promise.resolve();h.render();},
    async identify(s=h.socket){await s.open();s.message({t:'g_identity',id:'me',token:'a'.repeat(64)});h.render();},
    state(code='123456',s=h.socket){s.message({t:'g_state',rules:'g3',code,status:'lobby',startAt:0,now,members:[{id:'me',name:'An'}],racers:[]});h.render();},
    advance(ms){const end=now+ms;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;timers.delete(next[0]);next[1].fn();h.render();}now=end;h.render();},
    close(){for(const s of slots)s?.cleanup?.();closed=true;},
    get socket(){return sockets.at(-1);}
  };
  h.render();return h;
}
(async()=>{
  const code=(await bundleHook()).outputFiles[0].text;
  let count=0;
  async function test(label,fn){await fn();count++;console.log('PASS '+label);}
  await test('click while connecting waits for identity, sends once and enters on ack',async()=>{
    const h=host(code),s=h.socket;h.g.join('123456');h.g.join('123456');h.render();assert.equal(h.g.joining,true);assert.equal(s.sent.length,0);
    await s.open();assert.deepEqual(s.sent.map(x=>x.t),['g_identify']);h.rename('Tên mới');
    s.message({t:'g_identity',id:'me',token:'a'.repeat(64)});h.render();assert.deepEqual(s.sent.map(x=>x.t),['g_identify','g_join']);assert.equal(s.sent[1].name,'An');
    s.message({t:'g_identity',id:'me',token:'a'.repeat(64)});assert.equal(s.sent.length,2);h.state();assert.equal(h.g.joining,false);assert.equal(h.g.room.code,'123456');assert.equal(h.g.error,'');h.close();
  });
  await test('initial connection retries automatically without a saved room',async()=>{
    const h=host(code);h.socket.drop();h.render();assert.equal(h.g.status,'connecting');h.advance(1000);assert.equal(h.sockets.length,2);await h.identify();assert.equal(h.g.status,'online');assert.equal(h.g.error,'');h.close();
  });
  await test('queued join survives repeated transport failures without another click',async()=>{
    const h=host(code);h.g.join('123456');h.render();h.socket.drop();h.render();h.advance(1000);h.socket.drop();h.render();h.advance(2000);await h.identify();assert.equal(h.socket.sent.filter(x=>x.t==='g_join').length,1);h.state();assert.equal(h.g.room.code,'123456');h.close();
  });
  await test('socket opening without identity still times out and retries',async()=>{
    const h=host(code);await h.socket.open();h.advance(6000);assert.equal(h.g.status,'connecting');h.advance(1000);assert.equal(h.sockets.length,2);h.close();
  });
  await test('stalled storage or safety ticket cannot bypass the connection deadline',async()=>{
    let resolve;const blocked=new Promise(r=>{resolve=r;});const h=host(code,{ticket:()=>blocked});h.g.join('123456');h.render();const old=h.socket,p=old.open();h.advance(7000);resolve({ticket:'late'});await p;assert.equal(old.sent.length,0);assert.equal(h.sockets.length,2);h.close();
  });
  await test('lost room ack retries only join and ignores late state from old socket',async()=>{
    const h=host(code);h.g.join('123456');h.render();await h.identify();const old=h.socket;h.advance(7000);assert.equal(h.sockets.length,2);h.state('123456',old);assert.equal(h.g.room,null);await h.identify();assert.equal(h.socket.sent.filter(x=>x.t==='g_join').length,1);h.state();assert.equal(h.g.joining,false);h.close();
  });
  await test('retry budget stops after three retries and manual retry retains intent',async()=>{
    const h=host(code);h.g.join('123456');h.render();for(const delay of [1000,2000,3000]){h.socket.drop();h.render();h.advance(delay);}h.socket.drop();h.render();assert.equal(h.sockets.length,4);assert.equal(h.g.status,'offline');assert.equal(h.g.joining,true);h.advance(60000);assert.equal(h.sockets.length,4);
    h.g.retry();h.render();await h.identify();h.state();assert.equal(h.g.room.code,'123456');assert.equal(h.g.error,'');h.close();
  });
  await test('server rejection ends pending join and does not retry invalid rooms',async()=>{
    const h=host(code);h.g.join('123456');h.render();await h.identify();h.socket.message({t:'g_error',message:'Phòng đã đủ 8 người.'});h.render();assert.equal(h.g.joining,false);assert.equal(h.g.status,'online');assert.equal(h.g.error,'Phòng đã đủ 8 người.');h.advance(10000);assert.equal(h.sockets.length,1);
    h.g.join('654321');h.render();h.state('654321');assert.equal(h.g.room.code,'654321');assert.equal(h.g.error,'');h.close();
  });
  await test('cancel before identity prevents join, delayed old messages and resume',async()=>{
    const h=host(code,{storage:{'group:room:v1':'999999'}});const old=h.socket;h.g.join('123456');h.render();h.g.cancelJoin();h.render();await h.identify(old);h.state('123456',old);assert.equal(h.g.room,null);await h.identify();assert.equal(h.g.joining,false);assert(!h.socket.sent.some(x=>x.t==='g_join'||x.t==='g_resume'));h.close();
  });
  await test('cancel after send allows a different code and ignores old room ack',async()=>{
    const h=host(code);await h.identify();h.g.join('123456');h.render();const old=h.socket;h.g.cancelJoin();h.render();h.g.join('654321');h.render();h.state('123456',old);assert.equal(h.g.room,null);await h.identify();assert.equal(h.socket.sent.find(x=>x.t==='g_join').code,'654321');h.state('654321');assert.equal(h.g.room.code,'654321');h.close();
  });
  await test('new invitation overrides a saved room and suppresses unrelated snapshots',async()=>{
    const h=host(code,{storage:{'group:room:v1':'999999'}});h.g.join('123456');h.render();await h.identify();assert(!h.socket.sent.some(x=>x.t==='g_resume'));h.state('999999');assert.equal(h.g.room,null);h.state();assert.equal(h.g.room.code,'123456');h.close();
  });
  await test('new join during resume waits for old response without entering the old room',async()=>{
    const h=host(code,{storage:{'group:room:v1':'999999'}});await h.identify();assert(h.socket.sent.some(x=>x.t==='g_resume'));h.g.join('123456');h.render();assert(!h.socket.sent.some(x=>x.t==='g_join'));h.state('999999');assert.equal(h.g.room,null);assert.equal(h.socket.sent.find(x=>x.t==='g_join').code,'123456');h.state();h.close();
  });
  await test('resume rejection does not discard a new pending join',async()=>{
    const h=host(code,{storage:{'group:room:v1':'999999'}});await h.identify();h.g.join('123456');h.render();h.socket.message({t:'g_error',message:'Không có chỗ cũ'});h.render();assert(h.g.joining);assert.equal(h.g.error,'');assert(h.socket.sent.some(x=>x.t==='g_join'));h.state();h.close();
  });
  await test('existing room reconnect resumes instead of replaying join',async()=>{
    const h=host(code);await h.identify();h.state();h.socket.drop();h.render();h.advance(1000);await h.identify();assert.deepEqual(h.socket.sent.map(x=>x.t),['g_identify','g_resume']);h.state();assert.equal(h.g.error,'');assert.equal(h.g.status,'online');h.close();
  });
  await test('another-tab close is terminal and does not enter a reconnect fight',async()=>{
    const h=host(code);h.g.join('123456');h.render();h.socket.drop(4001);h.render();assert.equal(h.g.status,'offline');assert.equal(h.g.joining,false);h.advance(60000);assert.equal(h.sockets.length,1);h.close();
  });
  await test('unmount cancels queued join and timers',async()=>{
    const h=host(code);h.g.join('123456');h.render();const old=h.socket;h.close();await old.open();old.message({t:'g_identity',id:'me',token:'late'});assert.equal(old.sent.length,0);assert.equal(h.timers.size,0);
  });
  await test('leave while queued cannot revive pending intent',async()=>{
    const h=host(code);h.g.join('123456');h.render();const old=h.socket;h.g.leave();h.render();await h.identify(old);assert(!old.sent.some(x=>x.t==='g_join'));await h.identify();assert(!h.socket.sent.some(x=>x.t==='g_join'||x.t==='g_resume'));assert.equal(h.g.joining,false);h.close();
  });
  await test('valid code can be submitted directly from offline without separate retry',async()=>{
    const h=host(code);for(const delay of [1000,2000,3000]){h.socket.drop();h.render();h.advance(delay);}h.socket.drop();h.render();assert.equal(h.g.status,'offline');h.g.join('123456');h.render();await h.identify();h.state();assert.equal(h.g.room.code,'123456');h.close();
  });
  function nodes(tree){return !tree?[]:Array.isArray(tree)?tree.flatMap(nodes):typeof tree==='object'?[tree,...nodes(tree.props?.children)]:[];}
  const text=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(text).join(''):text(tree?.props?.children??'');
  const button=(h,label)=>nodes(h.g).find(n=>n.props?.accessibilityRole==='button'&&text(n)===label);
  await test('actual screen accepts a six-digit code while connecting and shows cancel/pending',async()=>{
    const h=host(code,{screen:true});await h.flush();
    assert.equal(button(h,'Vào phòng').props.disabled,true);
    nodes(h.g).find(n=>n.props?.accessibilityLabel==='Mã phòng nhóm').props.onChangeText('123 456');h.render();
    // Native six-digit completion starts the existing pending join immediately.
    assert(button(h,'Hủy vào phòng'));assert(button(h,'Đang vào phòng…').props.disabled);
    assert.equal(nodes(h.g).find(n=>n.props?.accessibilityLabel==='Mã phòng nhóm').props.editable,false);
    await h.identify();h.state();assert(!button(h,'Vào phòng'));const lobby=nodes(h.g).find(n=>n.type==='GroupLobbyNative');assert(lobby);assert(!nodes(h.g).some(n=>n.type==='GroupLobbyWeb'||n.type==='GroupInviteLanding'||n.type==='SafariNoteCard'));lobby.props.onExit();assert(h.socket.sent.some(x=>x.t==='g_leave'));h.close();
  });
  await test('actual invitation screen queues before online and cancel does not autojoin again',async()=>{
    const h=host(code,{screen:true,inviteCode:'123456'});await h.flush();h.render();assert(button(h,'Hủy vào phòng'));assert.equal(h.socket.sent.length,0);
    button(h,'Hủy vào phòng').props.onPress();h.render();await h.identify();assert(!h.socket.sent.some(x=>x.t==='g_join'));assert(button(h,'Vào phòng'));h.close();
  });
  console.log(`PASS ${count} group connection journeys`);
})().catch(e=>{console.error(e);process.exitCode=1;});
