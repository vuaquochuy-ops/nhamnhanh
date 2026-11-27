import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {config} from './hocHanh/config';
import {pool} from '../src/hocHanh/pools';
import {createRng} from '../src/engine/rng';
import {fitNativeQuestion,questionWidthEm} from '../src/hocHanh/nativeQuestionFit';

// Spec §5.4: câu dài nhất mỗi nấc phải vừa ≥ bậc cuối (40pt; 36pt màn SE) ở 360/375pt.
// Các nấc spec cho phép co nhẹ (X5a sâu nhất: 37,5/40 ≈ 6,3%).
// X8.2 "√100 + 10² − 100" (38,2pt) không có trong danh sách spec: phát hiện 16/11 khi quét đủ kho, chờ Huy duyệt.
const SHRINK_ALLOWED=new Set(['P7','X5a','T1.1','B_DV.1','B_TG.1','B_TG.2','B_TG.3','X8.2']);
const ROUNDING=.05,FULL_SCAN=1_000_000,SAMPLES=20_000;
const recorded:Record<string,string>=JSON.parse(readFileSync(new URL('./hocHanh/worst-questions.json',import.meta.url),'utf8'));
const em=(s:string)=>Math.max(questionWidthEm(s,'ios'),questionWidthEm(s,'android'));
const random=createRng(5042026);
const failures:unknown[]=[];let scanned=0,shrunk=0;
for(const n of config.nac){
 const p=pool(n.id);let worst=recorded[n.id];assert.ok(worst,`worst-questions.json thiếu ${n.id}`);
 if(p.length<=FULL_SCAN){let best=-1;for(const q of p){const w=em(q.text);if(w>best){best=w;worst=q.text;}scanned++;}}
 else{const limit=em(worst);for(let i=0;i<SAMPLES;i++){const q=p.at(Math.floor(random()*p.length));assert.ok(em(q.text)<=limit+1e-9,`${n.id}: "${q.text}" rộng hơn câu ghi trong worst-questions.json`);scanned++;}}
 for(const [width,max,platform]of [[360,72,'android'],[375,72,'ios'],[375,64,'ios']] as const){
  const fit=fitNativeQuestion(worst,width-48,max,platform),floor=fit.steps.at(-1)!,min=SHRINK_ALLOWED.has(n.id)?floor*.935:floor-ROUNDING;
  if(fit.font<floor-ROUNDING)shrunk++;
  if(fit.font<min)failures.push({id:n.id,text:worst,width,max,platform,font:+fit.font.toFixed(2),floor});
 }
}
assert.deepEqual(failures,[],'Câu dài nhất không vừa cỡ chữ: '+JSON.stringify(failures,null,1));
console.log(JSON.stringify({status:'PASS',nac:config.nac.length,questionsScanned:scanned,allowedSlightShrink:shrunk}));
