const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const root=path.join(__dirname,'..');
(async()=>{
 const built=await esbuild.build({entryPoints:[path.join(root,'src/effects/nativeSixSevenPort.ts')],bundle:true,write:false,platform:'node',format:'cjs'});
 let reduced=false,notices=0,sounds=[],id=0,timers=new Map();const box={module:{exports:{}},setTimeout:(f,ms)=>{timers.set(++id,{f,ms});return id;},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(built.outputFiles[0].text,box);const fx=box.module.exports.createNativeSixSeven(()=>reduced,m=>sounds.push(m));const off=fx.subscribe(()=>notices++);
 assert.equal(fx.port.duration(),1500);fx.port.show(1500,false);assert.equal(fx.snapshot().duration,1500);assert.equal([...timers.values()][0].ms,1500);fx.release();assert.equal(fx.snapshot(),null);assert.equal(timers.size,0);
 reduced=true;assert.equal(fx.port.duration(),900);fx.port.show(900,true,true);fx.release();assert(fx.snapshot().terminal,'last Sprint 67 survives GameScreen unmount');[...timers.values()][0].f();assert.equal(fx.snapshot(),null);fx.port.show(900,false);fx.port.cancel();assert.equal(fx.snapshot(),null);assert.deepEqual(sounds,[false,true,false]);off();assert(notices>=6);
 const ts=require('typescript'),source=require('node:fs').readFileSync(path.join(root,'src/engine/useGame.ts'),'utf8'),tree=ts.createSourceFile('useGame.ts',source,99,true);let effect;function visit(n){if(ts.isCallExpression(n)&&n.expression.getText(tree)==='useEffect'&&n.arguments[0]?.getText(tree).includes('egg.deadline()'))effect=n.arguments[0].getText(tree);ts.forEachChild(n,visit)}visit(tree);assert(effect);let settled=0;const native={sixSeven:fx.port,phase:'playing',heldQuestion:{current:{}},egg:{deadline:()=>Date.now()+100},Date,Math,setTimeout,clearTimeout,settleEgg:()=>settled++};const cleanup=vm.runInNewContext(ts.transpileModule('('+effect+')()',{compilerOptions:{target:99}}).outputText,native);cleanup();
 console.log('PASS native 67 port: reduced motion timing, milestone priority argument, cancel/restart and terminal overlay lifetime');
 // Same owner/version/tier API contract; native persistence must never borrow another owner's rank.
 const cache=await esbuild.build({entryPoints:[path.join(root,'src/account/sprintLeaderboard.native.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'cache',setup(b){b.onResolve({filter:/^\.\/api$|async-storage/},a=>({path:a.path,namespace:'cache'}));b.onLoad({filter:/.*/,namespace:'cache'},a=>({contents:a.path==='./api'?'export const api=(...a)=>host.request(...a);':'export default {getItem:async k=>host.disk.get(k)??null,setItem:async(k,v)=>{host.disk.set(k,v)}};'}));}}]});
 const disk=new Map(),pending=[],host={disk,request:(...a)=>new Promise((resolve,reject)=>pending.push({a,resolve,reject}))},context={module:{exports:{}},host};vm.runInNewContext(cache.outputFiles[0].text,context);const c=context.module.exports;
 const board=(owner,tier,rank=5)=>({rules:'sprint-mastery-v3',tier,total:8,counts:{all:8,1:2,2:2,3:4},versions:[],viewer:{id:owner,currentTier:3,rankedTier:3,record:null},rows:[{id:'p',name:'Player',username:'player',tier:3,value:42000,plays:8,rank:1}],me:{id:owner,tier:3,value:49000,rank,next:null,near:[],goal:null}});
 const first=c.loadSprintBoard('a',3),dup=c.loadSprintBoard('a',3);assert.equal(first,dup);await Promise.resolve();pending.shift().resolve(board('a',3));await first;assert.equal(c.readSprintBoardNow('a',3).me.rank,5);assert.equal(c.readSprintBoardNow('b',3),null);assert.equal(c.readSprintBoardNow('a',2),null);
 const old=c.loadSprintBoard('a',3),fresh=c.loadSprintBoard('a',3,true),o=pending.shift(),n=pending.shift();n.resolve(board('a',3,2));await fresh;o.resolve(board('a',3,8));await old;assert.equal(c.readSprintBoardNow('a',3).me.rank,2);
 const wrong=c.loadSprintBoard('b',3);await Promise.resolve();pending.shift().resolve(board('a',3));await assert.rejects(wrong);assert.equal(c.readSprintBoardNow('b',3),null);
 const offline=c.loadSprintBoard('a',3);pending.shift().reject(Error('offline'));assert.equal((await offline).me.rank,2);assert(disk.has('sprint-board:sprint-mastery-v3:a:3'));
 console.log('PASS native leaderboard cache: owner/tier/version scopes, request dedupe, late response and offline fallback');
 const fixture=board('a',3);fixture.rows.push({id:'q',name:'Second',username:'second',tier:3,value:43000,rank:2,plays:3},{id:'r',name:'Third',username:'third',tier:3,value:44000,rank:3,plays:2},{id:'a',name:'You',username:'you',tier:3,value:49000,rank:5,plays:1});
 const render=await esbuild.build({entryPoints:[path.join(root,'src/native/NativeTempleScreen.tsx')],bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'render',setup(b){
 const mocks={
 'react-native':`import {createElement} from 'react';export const View=p=>createElement('div',{},p.children),Pressable=p=>createElement('button',{'aria-selected':p.accessibilityState?.selected},p.children),ScrollView=View,Modal=()=>null,ActivityIndicator=()=>null,Platform={OS:'ios'},StyleSheet={create:s=>s,absoluteFill:{}};`,
 '../i18n/ui':`export {Pressable,View} from 'react-native';import {createElement} from 'react';export const Text=p=>createElement('span',{},p.children);`,
 '../account/AccountProvider':`export const useAccount=()=>({user:{id:'a',name:'You'},sessionState:'ready',records:[],queuedRuns:[]});`,
 '../account/sprintLeaderboard':`export const readSprintBoardNow=()=>host.fixture,loadSprintBoard=async()=>host.fixture;`,
 '../account/api':`export const api=async()=>host.fixture;`,
 '../account/track':`export const trackEngagement=()=>{};`,
 '../engine/records':`export const getBest=async()=>null,getArchivedTowerBest=async()=>null;`,
 '../components/TempleArrival':`export const TempleArrival=p=>p.children;`,
 '../audio/useMusicScene':`export const useMusicScene=()=>{};`,
 './NativeChrome':`import {createElement} from 'react';export const nativeColors={gold:'#E6C887',muted:'#B8C2D3'},NativeIcon=()=>null,NativeButton=p=>createElement('button',{},p.children);`,
 'react-native-safe-area-context':`export {View as SafeAreaView} from 'react-native';`,
 'react-native-svg':`import {createElement} from 'react';const node=p=>createElement('svg',{},p.children);export default node;export const Circle=node,Defs=node,Ellipse=node,G=node,LinearGradient=node,Path=node,Polygon=node,RadialGradient=node,Rect=node,Stop=node,Text=node,TextPath=node,Mask=node,Line=node,SvgXml=node;`,
 '@react-native-async-storage/async-storage':`export default {getItem:async()=>null};`,
 };
 b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'render'}:null);b.onLoad({filter:/.*/,namespace:'render'},a=>({loader:'js',contents:mocks[a.path]}));
 }}]});
 const r={module:{exports:{}},require,host:{fixture},console,process};vm.runInNewContext(render.outputFiles[0].text,r);const html=renderToStaticMarkup(React.createElement(r.module.exports.NativeTempleScreen,{mastery:{version:'sprint-mastery-v3',tier:3,best:{3:49000}},celebration:null,onCelebrated(){},onPlay(){},onAccount(){}}));
 for(const word of ['Tổng','Bậc 1','Bậc 5','Player','Second','Third','Gần bạn','Top đầu','Hạng #5'])assert(html.includes(word),word);
 console.log('PASS actual native temple SSR: six tier choices, cached podium, personal rank and top/near controls; no pixel/device claim');
})().catch(e=>{console.error(e);process.exitCode=1});
