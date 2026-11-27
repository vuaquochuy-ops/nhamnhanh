/** Native branches of the shared web effects, with fake host views, animation backend and clock.
 * Checks trigger/lifecycle/contents; it does not measure device pixels, sound or frame rate. */
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..');
 const built=await esbuild.build({stdin:{contents:"export {QuestionBoard} from './src/components/QuestionBoard';export {ComboFeedback} from './src/components/ComboFeedback';export {HeatBackground} from './src/components/HeatBackground';export {GroundSmash} from './src/components/GroundSmash';export {RecordStage} from './src/components/RecordSlam';export {Celebration} from './src/components/Celebration';export {Countdown} from './src/components/Countdown';export {CombatGame} from './src/screens/versus/CombatGame';export {CombatHealthBackground} from './src/screens/versus/CombatHealthBackground';",resolveDir:root,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node',jsx:'automatic',define:{__DEV__:'false'},plugins:[require('./localizationLegacyMock.cjs'),{name:'native-fx',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|react-native-svg)$/},a=>({path:a.path,namespace:'fx'}));
  b.onResolve({filter:/\/audio\/(sounds|music|haptics|duel|useMusicScene)$/},a=>({path:a.path.split('/').at(-1),namespace:'fx'}));
  b.onResolve({filter:/\/components\/(layout|PlaySurface|NumPad|AudioToggle|useKeyboardKeys)$/},a=>({path:a.path.split('/').at(-1),namespace:'leaf'}));
  b.onLoad({filter:/.*/,namespace:'leaf'},a=>({loader:'js',contents:a.path==='layout'?`export const useDesktopSize=()=>({roomy:false});`:a.path==='PlaySurface'?`export const PlaySurface=p=>({type:'PlaySurface',props:{children:[p.board,p.controls,p.pad]}});`:a.path==='NumPad'?`export const NumPad=p=>({type:'NumPad',props:p});`:a.path==='AudioToggle'?`export const AudioToggle=()=>null;`:`export const useKeyboardKeys=()=>{};`}));
  b.onLoad({filter:/.*/,namespace:'fx'},a=>({loader:'js',contents:a.path==='react'?`export const {useRef,useState,useEffect,useLayoutEffect,useMemo,useCallback,useSyncExternalStore}=__ctx.hooks;export const memo=f=>f;`:a.path==='react/jsx-runtime'?`export const jsx=(type,props,key)=>({type,props:props||{},key}),jsxs=jsx,Fragment='Fragment';`:a.path==='react-native'?`export const Platform={OS:'ios'},View='View',Text='Text',Pressable='Pressable',Animated=__ctx.Animated,Easing=__ctx.Easing,StyleSheet={create:s=>s,absoluteFill:{position:'absolute'},hairlineWidth:1},useWindowDimensions=()=>__ctx.viewport;`:a.path==='react-native-svg'?`export default 'Svg';export const Path='Path',Rect='Rect',Defs='Defs',LinearGradient='LinearGradient',Stop='Stop';`:a.path==='duel'?`export const duelImpact=kind=>__ctx.sound.push(['duel',kind]);`:a.path==='useMusicScene'?`export const useMusicScene=()=>{};`:a.path==='sounds'?`export const play=(...args)=>__ctx.sound.push(args);`:a.path==='music'?`export const setMusicIntensity=()=>{};`:`export const haptic=kind=>__ctx.haptic.push(kind);`}));
 }}]});
 function session(name,initial){
  let now=0,serial=0,current,dirty=false,props=initial,hosts=[],components=[];const instances=new Map(),timers=new Map();
  const ctx={sound:[],haptic:[],animations:[],viewport:{width:390,height:844,scale:1,fontScale:1}};
  const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  function state(value){const instance=current,i=instance.cursor++;if(!(i in instance.slots))instance.slots[i]=typeof value==='function'?value():value;return[instance.slots[i],v=>{const next=typeof v==='function'?v(instance.slots[i]):v;if(next!==instance.slots[i]){instance.slots[i]=next;dirty=true;}}];}
  function effect(fn,deps){const instance=current,i=instance.cursor++,old=instance.slots[i];if(equal(old?.deps,deps))return;old?.cleanup?.();instance.slots[i]={deps};instance.effects.push(()=>{instance.slots[i].cleanup=fn()});}
  function memo(fn,deps){const i=current.cursor++;if(!equal(current.slots[i]?.deps,deps))current.slots[i]={deps,value:fn()};return current.slots[i].value;}
  ctx.hooks={useState:state,useRef:value=>{const i=current.cursor++;return current.slots[i]??(current.slots[i]={current:value})},useEffect:effect,useLayoutEffect:effect,useMemo:memo,useCallback:(fn,deps)=>memo(()=>fn,deps),useSyncExternalStore:(_subscribe,get)=>{current.cursor++;return get()}};
  class Value{constructor(value){this.value=value;}setValue(value){this.value=value;}stopAnimation(){}interpolate(config){return {animated:this,config}}}
  const anim=(kind,value,config)=>({start(){ctx.animations.push({kind,value,config})},stop(){}});
  const compose=children=>({start(){children.forEach(a=>a.start())},stop(){children.forEach(a=>a.stop())}});
  ctx.Animated={Value,View:'AnimatedView',Text:'AnimatedText',timing:(v,c)=>anim('timing',v,c),spring:(v,c)=>anim('spring',v,c),sequence:compose,parallel:compose,loop:a=>compose([a]),delay:ms=>anim('delay',null,{duration:ms}),multiply:(...args)=>({multiply:args})};
  ctx.Easing={out:v=>v,in:v=>v,quad:'quad',cubic:'cubic',linear:'linear',back:v=>v};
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
 const style=node=>Object.assign({},...[node.props.style].flat(Infinity).filter(Boolean));
 const blank={id:0,kind:'correct',prevCombo:0,tier:0,milestone:false};let scenarios=0;
 const flash=session('ComboFeedback',{feedback:blank,combo:0,compact:false});
 flash.update({feedback:{...blank,id:1,kind:'wrong',prevCombo:15,penalty:'+2s',answer:'5 × 3 = 15'}});
 assert.match(flash.text(),/SAI!/);assert.match(flash.text(),/ĐỨT ×15/);assert.match(flash.text(),/5 × 3 = 15/);
 assert(flash.hosts().some(n=>style(n).opacity?.value===.14),'Native wrong flash must be visible');
 assert(flash.ctx.animations.some(a=>a.config.duration===190&&a.config.useNativeDriver));flash.advance(1051);assert(!flash.text().includes('SAI!'));flash.close();scenarios++;
 for(const [combo,color]of [[0,null],[5,'#FFD84D'],[10,'#FF982A'],[15,'#F04F48'],[20,'#439CFF'],[30,'#956AFF']]){
  const heat=session('HeatBackground',{combo});
  if(combo>=10){const stops=heat.hosts().filter(n=>n.type==='Stop');assert.equal(stops.length,3);assert(stops.every(n=>n.props.stopColor===color));assert.equal(stops.at(-1).props.stopOpacity,0);assert(heat.components().filter(n=>/^EmberDotNative[0-9]*$/.test(n.type.name)).length>=8);}
  if(combo===0)assert.equal(heat.hosts().filter(n=>n.type==='LinearGradient').length,0);
  heat.close();scenarios++;
 }
 const smash=session('GroundSmash',{trigger:1,clearKey:'group-timeout-1',originX:195,originY:240});
 assert.match(smash.text(),/NGU/);
 assert(!smash.ctx.animations.some(a=>a.config.duration===150&&a.config.toValue===0),'Mounting a group timeout cannot clear its own NGU before impact');
 smash.update({clearKey:'next-question'});assert(smash.ctx.animations.some(a=>a.config.duration===150&&a.config.toValue===0),'A later question still clears NGU');smash.close();scenarios++;
 const board=session('QuestionBoard',{question:{text:'5 × 3',answer:15,diff:1},input:'',level:1,combo:0,feedback:blank,nativeArena:true,questionKey:'q1',active:true,durationMs:1000});
 const boardHost=board.hosts().find(n=>n.props.onLayout);boardHost.props.onLayout({nativeEvent:{layout:{width:390,height:280}}});board.render();
 board.update({combo:5,feedback:{...blank,id:1,kind:'correct',milestone:true,tier:0,pop:{text:'+42',bad:false}}});
 assert.match(board.text(),/Combo/);assert.match(board.text(),/Thần đồng/);assert.match(board.text(),/\+42/);
 assert(board.ctx.animations.some(a=>a.config.duration===100&&a.config.useNativeDriver));
 board.advance(1250);assert(board.ctx.sound.some(a=>a[0]==='smash'));assert(board.ctx.haptic.includes('smash'));
 assert(board.components().some(n=>/^GroundSmash[0-9]*$/.test(n.type.name)));
 assert(board.hosts().filter(n=>n.type==='Text'&&n.props.children==='NGU').length>=2,'NGU label and impact word must both render');board.close();scenarios++;
 for(const variant of ['game','result']){
  const record=session('RecordStage',{trigger:0,variant,children:'typing stays live'});record.update({trigger:1});
  for(const n of record.hosts())n.props.onLayout?.({nativeEvent:{layout:{width:390,height:844}}});record.render();
  assert(record.ctx.sound.some(a=>a[0]==='vai'));record.advance(150);assert(record.ctx.haptic.includes('smash'));assert.match(record.text(),/VÃI!/);
  const frame=record.hosts().find(n=>n.type==='AnimatedView'&&style(n).flex===1);assert(frame);
  assert.equal(!!style(frame).transform,variant==='result','In-game record effect must keep the keyboard still');
  assert(record.components().some(n=>/^PieceNative[0-9]*$/.test(n.type.name)));record.advance(3000);assert(!record.text().includes('VÃI!'));record.close();scenarios++;
 }
 const resultVisual=session('RecordStage',{trigger:0,variant:'result',sound:null,children:'result'});resultVisual.update({trigger:1});
 for(const n of resultVisual.hosts())n.props.onLayout?.({nativeEvent:{layout:{width:390,height:844}}});resultVisual.render();
 assert(!resultVisual.ctx.sound.some(a=>a[0]==='vai'),'Result screen owns its audio cue so the visual must not play it twice');
 assert.match(resultVisual.text(),/VÃI!/);resultVisual.close();scenarios++;
 const celebration=session('Celebration',{spec:null});celebration.update({spec:{id:1,banner:'LÊN TẦNG 2!',fanfare:false,placement:'top'}});
 assert.match(celebration.text(),/LÊN TẦNG 2/);assert.equal(celebration.components().filter(n=>/^PieceNative[0-9]*$/.test(n.type.name)).length,46);assert.equal(celebration.ctx.sound.length,0);assert(celebration.ctx.haptic.includes('success'));
 celebration.advance(3001);assert(!celebration.text().includes('LÊN TẦNG'));celebration.close();scenarios++;
 const countdown=session('Countdown',{value:3});countdown.update({value:2});countdown.update({value:1});assert.equal(countdown.ctx.sound.filter(a=>a[0]==='count').length,3);assert.equal(countdown.ctx.haptic.length,3);assert(countdown.ctx.animations.every(a=>a.config.useNativeDriver));countdown.close();scenarios++;
 const base={run:{question:{text:'5 × 3',answer:15,diff:1,d:1.2},combo:0,level:1},input:'',inputVersion:1,phase:'playing',energy:0,feedback:blank,myId:'a',live:[{id:'a',combat:{hp:100}},{id:'b',combat:{hp:100}}],room:{players:[{id:'a',name:'A'},{id:'b',name:'B'}]},combatFx:{id:0,events:[]},press(){},skip(){}};
 const combat=session('CombatGame',{v:base,onForfeit(){}});
 const charged={...base,energy:30,feedback:{...blank,id:1,energyDelta:30},combatFx:{id:1,noticeId:1,text:'Đánh −8 máu · Đối thủ còn 92/100',events:[{i:0,attack:8}]}};
 combat.update({v:charged});
 assert(combat.ctx.animations.some(a=>a.config.duration===260&&a.config.useNativeDriver),'Native shot beam');
 assert(combat.ctx.animations.some(a=>a.config.duration===600&&a.config.useNativeDriver),'Native energy pop');
 assert(combat.ctx.animations.some(a=>a.config.duration===1500&&a.config.useNativeDriver),'Native damage notice');
 assert(combat.hosts().some(n=>n.props.children==='+30'&&!!style(n).opacity?.animated),'Energy pop must not stay at opacity zero');
 assert(combat.hosts().some(n=>n.props.children===charged.combatFx.text&&!!style(n).opacity?.animated),'Damage notice must not stay at opacity zero');
 const notices=combat.ctx.animations.filter(a=>a.config.duration===1500).length;
 combat.update({v:{...charged,energy:60,feedback:{...blank,id:2,energyDelta:30},combatFx:{...charged.combatFx,id:2,events:[]}}});
 assert.equal(combat.ctx.animations.filter(a=>a.config.duration===1500).length,notices,'Energy-only update preserves the damage notice');
 combat.close();scenarios++;
 const health=session('CombatHealthBackground',{hp:100,active:true,fx:{id:0,events:[]}});
 health.update({hp:20,fx:{id:1,events:[{i:1,attack:8}]}});
 assert(health.hosts().some(n=>n.props.accessibilityLabel==='Máu nguy hiểm'));
 assert(health.ctx.animations.some(a=>a.config.toValue===.85&&a.config.useNativeDriver),'Native hit flash');
 assert(health.ctx.animations.some(a=>a.config.toValue===.35&&a.config.duration===550&&a.config.useNativeDriver),'Native danger pulse');
 assert(health.ctx.sound.some(a=>a[0]==='duel'&&a[1]==='danger'));
 health.update({hp:28,fx:{id:2,events:[{i:0,heal:8}]}});
 assert(health.ctx.animations.some(a=>a.config.toValue===.55&&a.config.useNativeDriver),'Native healing flash');
 assert(!health.hosts().some(n=>n.props.accessibilityLabel==='Máu nguy hiểm'));health.close();scenarios++;
 console.log(`PASS: ${scenarios} native visual-effect scenarios: wrong flash/break/answer, five heat stages, correct/speed/points/NGU impact, VAI/confetti, stationary game keyboard, result shake, floor celebration, countdown, combat energy/beam/notice and health hit/heal/danger. Fake animation backend; device QA still required.`);
})().catch(error=>{console.error(error);process.exitCode=1});
