/** Critical-path contract: actual prepared renderer, DOM/motion/audio boundaries isolated. */
const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({entryPoints:[root+'/src/effects/SixSeven.web.ts'],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'visual',setup(b){
  b.onResolve({filter:/components\/useWebMotion$/},()=>({path:'motion',namespace:'mock'}));b.onResolve({filter:/audio\/sixSeven$/},()=>({path:'audio',namespace:'mock'}));
  b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:a.path==='motion'?`export const animateWebNode=(node,frames,options)=>__ctx.motion(node,frames,options);`:`export const prepareSixSevenSound=()=>{},playSixSevenSound=()=>{};`}));
 }}]});
 let creates=0,reads=0,serial=0,disconnected=0;const animations=[],timers=new Map(),nodes=new Map();
 const node=name=>({name,style:{},isConnected:true,setAttribute(){},toggleAttribute(){},appendChild(){},getBoundingClientRect(){reads++;return{left:0,top:0,width:375,height:300}},querySelector(key){if(!nodes.has(key))nodes.set(key,node(key));return nodes.get(key)}});
 const anchor=node('anchor'),document={head:node('head'),body:node('body'),timeline:{currentTime:100},createElement(name){creates++;return node(name)},getElementById:()=>anchor,addEventListener(){}};
 const ctx={motion(node,frames,options){const animation={node,frames,options,playing:false,currentTime:null,startTime:null,cancel(){this.playing=false},play(){this.playing=true}};animations.push(animation);return animation}};
 const sandbox={module:{exports:{}},exports:null,__ctx:ctx,document,Date,Math,ResizeObserver:class{observe(){}disconnect(){disconnected++}},setTimeout:(f,ms)=>{timers.set(++serial,{f,ms});return serial},clearTimeout:id=>timers.delete(id)};sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);
 const visual=sandbox.module.exports.prepareSixSeven(),prepared={creates,reads,animations:animations.length};assert(animations.length>10);assert(animations.every(a=>!a.playing),'no idle animations');
 for(const a of animations){assert.equal(a.options.easing,'linear','global easing must not shift beat offsets');for(const f of a.frames)assert(Object.keys(f).every(k=>['offset','opacity','transform','easing'].includes(k)),'motion only uses transform/opacity')}
 visual.show(1500,false);assert.deepEqual({creates,reads,animations:animations.length},prepared,'activation creates no nodes/keyframes or layout reads');assert(animations.filter(a=>a.playing).length>10);assert.equal(timers.size,1);assert(!animations.some(a=>a.node.name==='.rays'),'mobile omits costly ray layer');visual.cancel();assert.equal(timers.size,0);assert(animations.every(a=>!a.playing));
 visual.show(900,false);assert.equal(animations.filter(a=>a.playing).length,2,'reduced motion only fades stamp and ribbon');assert(animations.filter(a=>a.playing).every(a=>a.options.duration===900));visual.release();assert.equal(timers.size,0);assert.equal(anchor.style.opacity,'');assert.equal(disconnected,1);
 console.log('PASS prepared visual: no idle work, no trigger allocation/layout, fixed beat offsets, transform/opacity, reduced profile, cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
