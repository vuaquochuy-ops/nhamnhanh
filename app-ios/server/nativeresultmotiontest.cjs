/** Native branch of the "Chấm bài" result screens with fake host views, animation backend and clock.
 * Checks native-driver schedule, reduced motion, sound cues and cleanup; not device pixels, sound output or frame rate. */
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..');
 const built=await esbuild.build({stdin:{contents:"export {VersusResultHero} from './src/components/VersusResultHero';export {VersusFaceoff,StatDuel} from './src/components/VersusResultParts';export {GroupResults} from './src/group/GroupResults';",resolveDir:root,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node',jsx:'automatic',define:{__DEV__:'false'},plugins:[require('./localizationLegacyMock.cjs'),{name:'native-result',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|react-native-svg)$/},a=>({path:a.path,namespace:'fx'}));
  b.onResolve({filter:/\/audio\/(sounds|music|haptics|duel|useMusicScene)$/},a=>({path:a.path.split('/').at(-1),namespace:'fx'}));
  b.onResolve({filter:/(\/group\/telemetry|\.\/telemetry|\/debug)$/},a=>({path:a.path.split('/').at(-1),namespace:'leaf'}));
  b.onLoad({filter:/.*/,namespace:'leaf'},a=>({loader:'js',contents:a.path==='debug'?`export const isOff=()=>false;`:`export const groupFlow=(...args)=>__ctx.flow.push(args);`}));
  b.onLoad({filter:/.*/,namespace:'fx'},a=>({loader:'js',contents:a.path==='react'?`export const {useRef,useState,useEffect,useLayoutEffect,useMemo,useCallback,useSyncExternalStore}=__ctx.hooks;export const memo=f=>f;`:a.path==='react/jsx-runtime'?`export const jsx=(type,props,key)=>({type,props:props||{},key}),jsxs=jsx,Fragment='Fragment';`:a.path==='react-native'?`export const Platform={OS:'ios'},View='View',Text='Text',Pressable='Pressable',Animated=__ctx.Animated,Easing=__ctx.Easing,StyleSheet={create:s=>s,absoluteFill:{position:'absolute'},hairlineWidth:1},useWindowDimensions=()=>__ctx.viewport,AccessibilityInfo={isReduceMotionEnabled:()=>({then(f){f(__ctx.reduced);return{catch(){}}}}),addEventListener:()=>({remove(){}})};`:a.path==='react-native-svg'?`export default 'Svg';export const Path='Path',Rect='Rect',Defs='Defs',LinearGradient='LinearGradient',Stop='Stop';`:a.path==='duel'?`export const duelImpact=kind=>__ctx.sound.push(['duel',kind]);`:a.path==='useMusicScene'?`export const useMusicScene=()=>{};`:a.path==='sounds'?`export const play=(...args)=>__ctx.sound.push(args);`:a.path==='music'?`export const setMusicIntensity=()=>{};`:`export const haptic=kind=>__ctx.haptic.push(kind);`}));
 }}]});
 function session(name,initial,{reduced=false}={}){
  let now=0,serial=0,current,dirty=false,props=initial,hosts=[],components=[];const instances=new Map(),timers=new Map();
  const ctx={sound:[],haptic:[],animations:[],flow:[],reduced,viewport:{width:390,height:844,scale:1,fontScale:1}};
  const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  function state(value){const instance=current,i=instance.cursor++;if(!(i in instance.slots))instance.slots[i]=typeof value==='function'?value():value;return[instance.slots[i],v=>{const next=typeof v==='function'?v(instance.slots[i]):v;if(next!==instance.slots[i]){instance.slots[i]=next;dirty=true;}}];}
  function effect(fn,deps){const instance=current,i=instance.cursor++,old=instance.slots[i];if(equal(old?.deps,deps))return;old?.cleanup?.();instance.slots[i]={deps};instance.effects.push(()=>{instance.slots[i].cleanup=fn()});}
  function memo(fn,deps){const i=current.cursor++;if(!equal(current.slots[i]?.deps,deps))current.slots[i]={deps,value:fn()};return current.slots[i].value;}
  ctx.hooks={useState:state,useRef:value=>{const i=current.cursor++;return current.slots[i]??(current.slots[i]={current:value})},useEffect:effect,useLayoutEffect:effect,useMemo:memo,useCallback:(fn,deps)=>memo(()=>fn,deps),useSyncExternalStore:(_subscribe,get)=>{current.cursor++;return get()}};
  class Value{constructor(value){this.value=value;}setValue(value){this.value=value;}stopAnimation(){}interpolate(config){return {animated:this,config}}}
  const anim=(kind,value,config)=>({start(){ctx.animations.push({kind,value,config})},stop(){}});
  const compose=children=>({start(){children.forEach(a=>a.start())},stop(){children.forEach(a=>a.stop())}});
  ctx.Animated={Value,View:'AnimatedView',Text:'AnimatedText',timing:(v,c)=>anim('timing',v,c),spring:(v,c)=>anim('spring',v,c),sequence:compose,parallel:compose,loop:a=>compose([a]),delay:ms=>anim('delay',null,{duration:ms}),multiply:(...args)=>({multiply:args})};
  ctx.Easing={out:v=>v,in:v=>v,inOut:v=>v,bezier:(...p)=>'bezier('+p+')',quad:'quad',cubic:'cubic',linear:'linear',back:v=>v};
  class TestDate extends Date{static now(){return now}}
  const sandbox={module:{exports:{}},__ctx:ctx,Date:TestDate,Math,console,setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{fn,at:now+ms});return id},clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>{const id=++serial;timers.set(id,{fn,at:now+ms,period:ms});return id},clearInterval:id=>timers.delete(id)};
  vm.runInNewContext(built.outputFiles[0].text,sandbox);const Component=sandbox.module.exports[name];assert(Component,name);
  const text=node=>node==null||typeof node==='boolean'?'':typeof node!=='object'?String(node):Array.isArray(node)?node.map(text).join(' '):text(node.props?.children);
  function resolve(node,key){
   if(node==null||typeof node!=='object')return node;
   if(Array.isArray(node))return node.map((n,i)=>resolve(n,key+'/'+(n?.key??i)));
   if(typeof node.type==='function'){
    components.push(node);const id=key+':'+node.type.name;let instance=instances.get(id);if(!instance){instance={cursor:0,slots:[],effects:[]};instances.set(id,instance);}current=instance;instance.cursor=0;return resolve(node.type(node.props),id);
   }
   const out={...node,props:{...node.props,children:resolve(node.props.children,key+'/child')}};hosts.push(out);return out;
  }
  let tree;
  function render(){for(let pass=0;pass<20;pass++){dirty=false;hosts=[];components=[];tree=resolve({type:Component,props},'root');for(const instance of instances.values())while(instance.effects.length)instance.effects.shift()();if(!dirty)return;}throw Error('Unsettled '+name)}
  function advance(ms){const end=now+ms;for(let steps=0;steps<10000;steps++){const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;const[id,t]=due;now=t.at;if(t.period)t.at+=t.period;else timers.delete(id);t.fn();render();}now=end;render();}
  render();return{ctx,render,update:patch=>{props={...props,...patch};render()},advance,hosts:()=>hosts,components:()=>components,text:()=>text(tree),close(){for(const instance of instances.values())for(const slot of instance.slots)slot?.cleanup?.();assert.equal(timers.size,0,'Timers must be removed on '+name+' unmount');}};
 }
 const style=node=>Object.assign({},...[node.props.style].flat(Infinity).filter(Boolean)); const timings=s=>s.ctx.animations.filter(a=>a.kind==='timing');
 const has=(s,delay,duration)=>timings(s).some(a=>a.config.delay===delay&&a.config.duration===duration);
 const soundAt=(s,ms,name)=>{const before=s.ctx.sound.length;s.advance(ms);return s.ctx.sound.slice(before).some(a=>a[0]===name);};
 let scenarios=0;
 // 1v1 thắng: avatar 450, bóng 620, chữ từ 800 cách 80, gật sau khi nói xong; tất cả native driver, không spring cũ.
 const headline={id:'lead-4',text:'MINH, ĐẤU TIẾP HAY XIN HUY CHỈ BÀI?',effect:'burst',winnerCta:'',loserCta:''};
 const hero=session('VersusResultHero',{resultId:'v1',headline,won:true,speaker:'Huy',others:['Minh']});
 const words=hero.hosts().filter(n=>n.type==='Text'&&/^(MINH,|ĐẤU|TIẾP|HAY|XIN|HUY|CHỈ|BÀI\?)$/.test(n.props.children));
 assert.equal(words.length,8,'Headline splits into 8 chunks');
 assert(timings(hero).length>0&&hero.ctx.animations.every(a=>a.config.useNativeDriver!==false),'Every result tween uses the native driver');
 assert(!hero.ctx.animations.some(a=>a.kind==='spring'),'Old static spring pop is gone');
 assert(has(hero,450,360),'Avatar pops at 450ms');assert(has(hero,620,380),'Bubble opens at 620ms');
 for(let i=0;i<8;i++)assert(has(hero,800+i*80,340),'Word '+i+' pops on its beat');
 assert(has(hero,800+8*80+150,700),'Avatar nods after the last word');
 assert.equal(timings(hero).filter(a=>a.config.duration===850).length,6,'Six confetti sparks on a phone');
 const bubble=hero.hosts().find(n=>n.type==='AnimatedView'&&style(n).borderRadius===18);assert.equal(style(bubble).transformOrigin,'left bottom');
 assert(soundAt(hero,620,'stamp'),'Stamp cue with the bubble');assert(soundAt(hero,500,'tick'),'Tick cues with the words');
 hero.advance(3000);hero.close();scenarios++;
 const calm=session('VersusResultHero',{resultId:'v1r',headline,won:true,speaker:'Huy',others:['Minh']},{reduced:true});
 assert.equal(calm.ctx.animations.length,0,'Reduced motion shows the final state without tweens or sparks');
 assert.equal(calm.hosts().filter(n=>n.type==='Text'&&n.props.children==='HUY').length,1);calm.advance(3000);calm.close();scenarios++;
 const draw=session('VersusResultHero',{resultId:'v3',headline:{id:'draw',text:'CẢ HAI CÙNG GỤC.',effect:'burst',winnerCta:'',loserCta:''},won:false});
 assert(has(draw,450,380),'Neutral bubble opens with no avatar');assert(!has(draw,450,360));
 assert.equal(style(draw.hosts().find(n=>n.type==='AnimatedView'&&style(n).borderRadius===18)).transformOrigin,'center');draw.advance(3000);draw.close();scenarios++;
 // Tỷ số đối đầu: khối mở 520, số nảy 1150, vương miện rơi 1400; âm count/tick đúng nhịp.
 const face=session('VersusFaceoff',{resultId:'v1',animate:true,winner:'me',label:'Tỷ số đối đầu',left:{id:'me',name:'Huy',me:true,wins:6,before:5},right:{id:'op',name:'Minh',me:false,wins:2,before:2}});
 assert(has(face,520,340)&&has(face,1150,420)&&has(face,1400,420),'Faceoff reveal, score pop and crown drop');
 assert(soundAt(face,1150,'count'),'Score count cue');assert(soundAt(face,300,'tick'),'Crown tick cue');
 face.advance(1000);assert(face.text().includes('6')&&face.text().includes('BẠN'));face.close();scenarios++;
 const stats=[['Câu đúng',18,14],['Câu sai',2,5,true],['Combo dài nhất',9,4],['Đẩy câu phạt sang',7,3],['Bị đẩy câu phạt',3,7,true]].map(([label,mine,theirs,lowerBetter])=>({label,mine,theirs,lowerBetter}));
 const duel=session('StatDuel',{resultId:'v1',animate:true,stats,theirName:'Minh'});
 for(let i=0;i<5;i++){assert(has(duel,900+i*90,340),'Duel row '+i+' reveal');assert(has(duel,980+i*90,520),'Duel bars '+i+' grow');}
 const bars=duel.hosts().filter(n=>n.type==='AnimatedView'&&style(n).height===10);assert.equal(bars.length,10);
 assert.deepEqual([...new Set(bars.map(n=>style(n).transformOrigin))].sort(),['left','right'],'Bars grow from the centre axis');duel.close();scenarios++;
 // Bảng đua nhóm 5 người (giống fixture web): thanh dài 900, trượt 1650, vương miện 2350, tem 2550.
 const POINTS=[10,7,5,4,3,2,1,0],PLAYERS=[['Tú',24,2,1],['Lan',27,1,3],['Huy',16,4,2],['Khoa',17,3,4],['Vy',9,5,5]];
 const group=(rid)=>{const players=PLAYERS.map(([name,before,previousRank,place],i)=>({id:'g'+i,name,before,previousRank,place,award:POINTS[place-1]}));
  const after=[...players].sort((a,b)=>b.before+b.award-(a.before+a.award));
  const standings=after.map((p,i)=>({id:p.id,name:p.name,points:p.before+p.award,played:5,places:[p.place===1?2:1,1,1,1,0],rank:i+1,previousRank:p.previousRank,lastPlace:p.place,lastAward:p.award,lastRound:rid,bottomStreak:0}));
  const last=players.map(p=>({id:p.id,name:p.name,place:p.place,award:p.award,left:false,correct:30-p.place*3,score:900-p.place*100,hearts:Math.max(0,3-p.place),debt:p.place-1,bestCombo:13-p.place,sent:7-p.place,received:p.place}));
  return {t:'g_state',rules:'g3',code:'551203',status:'ended',startAt:0,now:0,racers:[],reason:'finish',members:players.map(p=>({id:p.id,name:p.name,ready:false,connected:true})),
   session:{id:'s',createdAt:0,rounds:5,standings,streakOwner:'g0',streak:1,recentCopies:[],last:{id:rid,number:5,startAt:0,endedAt:0,reason:'finish',winner:'g0',bottom:'g4',players:last,leaderChanged:true,headline:{id:'streak-broken',text:'TÚ CẮT CHUỖI 3 VÁN CỦA LAN.',detail:'',effect:'surge'}}}};};
 const race=session('GroupResults',{room:group('r1'),myId:'g2'});
 assert(race.text().includes('Tú vượt Lan!'),'Overtake banner');assert(race.text().includes('BÉT VÁN'),'Bottom stamp');
 assert(has(race,900,600),'Bars grow at 900ms');assert(has(race,1650,650),'Rows slide at 1650ms');assert(has(race,2350,520),'Crown jumps from the old leader at 2350ms');
 assert(has(race,2550,320),'Bottom stamp at 2550ms');assert(has(race,2550,380),'Overtake banner at 2550ms');assert(has(race,900,360),'Award chips');assert(has(race,2300,340),'Rank arrows after the slide');
 assert(race.ctx.animations.every(a=>a.config.useNativeDriver),'Race board runs on the native driver');
 const slides=race.hosts().filter(n=>n.type==='AnimatedView'&&style(n).height===78);assert.equal(slides.length,5,'Five race rows');
 const dy=slides.map(n=>style(n).transform[0].translateY.config.outputRange[0]);assert.deepEqual(dy,[78,-78,78,-78,0],'Rows start at their pre-round rank');
 const ghost=race.hosts().filter(n=>n.type==='AnimatedText');assert(ghost.some(n=>n.props.children==='♛'),'Old leader keeps the crown until it jumps');
 const cue=(ms,name)=>soundAt(race,ms,name);
 assert(cue(900,'tick'),'Tick as bars grow');assert(cue(750,'go'),'Go as rows slide');assert(cue(650,'levelup'),'Level-up when you climb');assert(race.ctx.haptic.includes('success'));
 assert(cue(450,'smash'),'Smash with the bottom stamp');assert(race.ctx.haptic.includes('heavy'));assert(cue(100,'stamp'),'Stamp when the crown changes hands');
 race.advance(2000);assert(race.text().includes('23'),'Points count up to the new total');race.close();scenarios++;
 const still=session('GroupResults',{room:group('r2'),myId:'g2'},{reduced:true});
 assert.equal(still.ctx.animations.length,0,'Reduced motion: race board shows final order only');assert(still.text().includes('23'));
 assert(still.hosts().filter(n=>n.type==='AnimatedText').every(n=>style(n).opacity.config.outputRange[1]===0),'Ghost rank hidden when not animating');
 still.advance(4000);still.close();scenarios++;
 console.log(`PASS: ${scenarios} native result-motion scenarios: 1v1 bubble/avatar/words/nod/sparks, reduced motion, neutral bubble, faceoff score/crown, duel bars, group race grow/slide/crown/stamp/banner with cues and haptics. Fake animation backend; not device pixels, audio output or FPS.`);
})().catch(error=>{console.error(error);process.exitCode=1});
