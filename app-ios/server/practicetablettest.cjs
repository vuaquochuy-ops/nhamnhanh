const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const out=await esbuild.build({entryPoints:[path.resolve(__dirname,'../src/components/practiceGeometry.ts')],bundle:true,write:false,platform:'node',format:'cjs'});const module={exports:{}};vm.runInNewContext(out.outputFiles[0].text,{module});const {libraryGeometry,isTabletWindow}=module.exports;
 for(const [w,h,fine,type] of [[390,844,false,'phone'],[844,390,false,'landscape'],[1180,820,false,'tablet'],[820,1180,false,'tablet'],[744,1133,false,'tablet'],[1133,744,false,'tablet'],[1366,1024,false,'tablet'],[1024,1366,false,'tablet'],[1280,800,true,'desktop'],[600,1024,false,'phone']]){
  const g=libraryGeometry({w,h,fine});assert.equal(g.tablet,type==='tablet');assert.equal(g.desktop,type==='desktop');assert.equal(g.landscape,type==='landscape');assert.equal(isTabletWindow(w,h,fine),type==='tablet');
  if(type==='tablet'){assert.equal(g.column,Math.min(720,w-96));assert(g.key>=56&&g.key<=88);assert(g.question<=2.2*g.budget.digit);assert(g.budget.guide>=40);}
  else{const landscape=w>h&&h<600,scale=fine&&w>=768?(w>=1100?1.9:1.6):1;assert.equal(g.key,Math.max(44,Math.min(64,Math.floor((landscape?h-160:h-340)/4))));assert.equal(g.scale,scale);assert.equal(g.slot,(h<640?34:48)*scale);}
 }
 const {tabletBudget}=module.exports;
 const landscape=libraryGeometry({w:1112,h:834,fine:false}),portrait=libraryGeometry({w:834,h:1112,fine:false});assert.equal(landscape.column,720);assert.equal(portrait.column,720);assert.equal(landscape.k,portrait.k);
 for(const [w,h]of[[834,1112],[744,1133],[820,1180],[1024,1366]])for(const [width,height]of[[w,h],[h,w]]){const b=tabletBudget(width,height-44);assert.equal(b.gap,12);assert(b.key>=56&&b.key<=88);assert(b.question<=b.digit*2);assert(b.header+b.top+b.hint+b.bottom+b.pad+b.qa+b.guide<=height-43);}
 assert.equal(tabletBudget(834,1112-44).key,85);
 assert(libraryGeometry({w:1133,h:692,windowH:712,fine:false}).tablet,'safe-area subtraction must not turn iPad mini landscape into a phone');
 const {tabletQuestionGeometry}=module.exports;
 for(const h of [240,320,440,600])for(const benchmark of [false,true])for(const skip of [false,true])for(const em of [4,8,18]){const g=tabletQuestionGeometry(664,h,2.35,em,skip,benchmark);assert(g.font*1.2+g.slot*1.25+(benchmark?76:100)+(skip?56:0)<=h+1,'Whole question/answer stack fits above keypad');assert(g.font*em<=664*.9+1,'Long question fits width');}
 console.log('PASS practice tablet: touch/window/orientation, Split View, phone/desktop original geometry, column/key and native question/answer budgets');
})().catch(e=>{console.error(e);process.exitCode=1});
