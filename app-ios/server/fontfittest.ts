import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import {makeSampler} from '../src/engine/towerContent';
import {t} from '../src/i18n/core';
import {questionWidthEm,questionSizeSteps,fitNativeQuestion,fitPencilQuestion,type QuestionFontPlatform} from '../src/components/nativeQuestionFit';
import {tabletQuestionGeometry} from '../src/components/practiceGeometry';
import {nativeQuestionFontSize} from '../src/components/questionTypography';
import refs from '../scripts/font-fit/reference.json';
const widths=[320,360,375,390,393,402,414,428,430,440,744,820,834,1024];
const worst=new Map<string,{text:string;em:number}>();let generated=0,checks=0,fallback=0;
function observe(group:string,text:string){
 generated++;
 for(const lang of ['vi','en'] as const)for(const os of ['ios','android'] as const){
  const translated=t(text,undefined,lang),em=questionWidthEm(translated,os),key=`${group}:${lang}:${os}`;
  if(em>(worst.get(key)?.em??0))worst.set(key,{text:translated,em});
 }
}
for(const s of SKILLS)for(let seed=0;seed<4096;seed++)observe('skill:'+s.id,s.gen(createRng(Math.imul(seed+1,7919))).text);
const profiles=new Set<string>();
for(let seed=1;seed<=24;seed++){
 const sample=makeSampler(seed*7919);
 for(let floor=1;floor<=150;floor++)for(let slot=1;slot<=9;slot++){
  const q=sample(floor,slot);profiles.add(q.profileId);observe('tower:'+q.profileId,q.text);
 }
}
for(const text of ['50% của 460','25% của 132','(12 + 11) × 3 + 15','√9801','7 × 8'])observe('regression:'+text,text);
const measureRows:{text:string;font:number;tableWidth:number;os:string}[]=[];
for(const [key,{text,em}] of worst){
 const os=key.split(':').at(-1) as QuestionFontPlatform;
 for(const width of widths){
  for(const maximum of width>=700?[96,64]:[72,64]){
   const fitted=fitNativeQuestion(text,width-48,maximum,os);checks++;
   assert(fitted.width<=width-48-2+1e-8,key+' '+width);
   assert.equal(fitted.width,fitted.font*em);
   const expected=questionSizeSteps(maximum).find(f=>f*em<=width-50);
   if(expected!==undefined)assert.equal(fitted.font,expected,'largest of six steps');
   else {assert(fitted.font<=fitted.steps[5]);fallback++;}
   if(width===375||width===744)measureRows.push({text,font:fitted.font,tableWidth:em*fitted.font,os});
  }
  if(width>=700){
   const fit=fitPencilQuestion(text,width,os);checks++;
   assert(fit.width<=(width-48)*.44-2+1e-8,'Pencil equation, equals and gap fit');
   for(const height of [240,320,440,600]){
    const geometry=tabletQuestionGeometry(width,height,1.5,em,true,false,{text,platform:os});checks++;
    assert(geometry.font*em<=width-50+1e-8,'practice native uses same measured widths');
    assert(geometry.font*1.2+geometry.slot*1.25+156<=height+1,'whole practice stack fits');
   }
  }
 }
}
for(const os of ['ios','android'] as const){
 const ref=refs.fonts[os];
 for(const [glyph,em] of Object.entries(ref.advances64Em))assert(questionWidthEm(glyph,os)>=em,'table covers real glyph '+glyph);
 for(const [size,probes]of Object.entries(ref.probesPt))for(const [text,measured]of Object.entries(probes)){
  const table=questionWidthEm(text,os)*Number(size);
  assert(table+1e-7>=measured,`${os} ${text} @${size}: ${table} < ${measured}`);
 }
 assert(questionWidthEm('🧠',os)>=2,'unknown fallback');
 assert.equal(questionWidthEm('của',os),questionWidthEm('của',os),'NFC');
}
assert.deepEqual(questionSizeSteps(72),[72,64,57,51,45,40]);
assert.deepEqual(questionSizeSteps(64),[64,57,51,45,40,36]);
assert.equal(nativeQuestionFontSize(400,{width:744,height:1133}),96,'iPad mini portrait uses the tablet maximum too');
assert.equal(nativeQuestionFontSize(240,{width:375,height:667}),64);
assert.equal(nativeQuestionFontSize(300,{width:390,height:844}),72);
assert(fitNativeQuestion('7 × 8',390-48,72,'ios').font===72);
// Khung chưa đo (bề rộng 0 hoặc âm): cỡ chữ phải > 0, Android ném lỗi với fontSize 0 (Android 1.0.2 vc12, 25/11).
for(const os of ['ios','android'] as const)for(const w of [0,-48,1])assert(fitNativeQuestion('12 + 34',w,72,os).font>=1,`font>=1 at width ${w} ${os}`);
if(process.env.FONT_FIT_MEASURE_ROWS)writeFileSync(process.env.FONT_FIT_MEASURE_ROWS,JSON.stringify(measureRows));
console.log(JSON.stringify({status:'PASS',skills:SKILLS.length,profiles:profiles.size,seedsPerSkill:4096,towerSeeds:24,floors:150,generated,longestCases:worst.size,checks,fallback,widths,fontProbes:'UIKit SF Heavy + Android system Roboto wght800, 81 measured sizes'}));
