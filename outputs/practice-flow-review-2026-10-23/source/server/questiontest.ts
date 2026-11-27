import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRun,applyAnswer,skipQuestion} from '../src/engine/run';
import {createTower,towerQuestion,climb,loseTowerHeart} from '../src/engine/tower';
import {newRacer,raceAnswer,raceLoss,racing} from '../src/engine/group';
import {GroupPrediction} from '../src/net/groupPrediction';
import {VersusPrediction} from '../src/net/versusPrediction';
import {QuestionStream,type Question} from '../src/engine/questions';
import {questionKey,isQuestionPoolExhausted} from '../src/engine/questionHistory';
import {RULESET,PREVIOUS_RULESET,type RunResult} from '../src/engine/modes';
import {isMasterySlot,MASTERY_VERSION} from '../src/engine/sprintMastery';
import {verifyRun} from './verifyRun';
let checked=0;
function remember(seen:Set<string>,q:Question){const key=questionKey(q.text);assert(!seen.has(key),`Trùng trong một ván: ${q.text}`);seen.add(key);checked++;}
for(const mode of ['sprint','blitz','versus'] as const)for(let seed=1;seed<=500;seed++){
 const a=createRun(seed,mode),b=createRun(seed,mode),seen=new Set<string>();
 while(mode==='sprint'?a.correct<20:seen.size<100){assert.deepEqual(a.question,b.question);assert(!a.exhausted);remember(seen,a.question);
  if(seen.size%13===4){skipQuestion(a);skipQuestion(b);}else{const value=String(a.question.answer+(seen.size%17===9?1:0));applyAnswer(a,value,800);applyAnswer(b,value,800);}}
 assert.deepEqual(createRun(seed,mode).question,createRun(seed,mode).question);
}
console.log('✓ Chơi đơn/1v1: cùng seed cùng đề; đúng/sai/bỏ qua không lặp trong ván');
for(let tier=1;tier<=5;tier++)for(let seed=1;seed<=500;seed++){
 const r=createRun(seed,'sprint',tier),seen=new Set<string>();
 while(r.correct<20){assert(!r.exhausted);remember(seen,r.question);const n=seen.size;if(n%11===4)skipQuestion(r);else applyAnswer(r,String(r.question.answer+(n%17===8?1:0)),800);}
}
for(let seed=1;seed<=100;seed++){
 const r=createRun(seed,'sprint',2),seen=new Set<string>();
 while(!isMasterySlot(2,r.correct)){remember(seen,r.question);applyAnswer(r,String(r.question.answer),800);}
 for(let n=0;n<100;n++){assert(!r.exhausted);remember(seen,r.question);skipQuestion(r);}
}
console.log('✓ Cả 5 bậc và 100 lần bỏ qua cùng một vị trí mastery: câu thật đã hiện không lặp');
for(let seed=1;seed<=500;seed++){
 const t=createTower(seed,'t3'),seen=new Set<string>();
 for(let n=0;n<150;n++){const q=towerQuestion(t);assert(!t.exhausted);remember(seen,q);if(n%19===11)loseTowerHeart(t);else climb(t,q.diff,n,800,10000);}
 const p=newRacer('a','A',seed,0),groupSeen=new Set<string>();
 while(racing(p)){remember(groupSeen,p.question);if(p.questionId%19===11)raceLoss(p,p.questionAt+100,'skip');else raceAnswer(p,String(p.question.answer),p.questionId,p.questionAt+100);}
 assert(!p.poolExhausted);
}
console.log('✓ Leo Tới Nóc và Đua nhóm: không lặp câu khi leo dài hoặc mất tim');
const roots=Array.from({length:7},(_,i)=>`√${(i+6)**2}`),level=1+99*Math.log10(3/1.2);
const pace={step:20,previous:{id:'S2',d:3},level,recent:['S2']};
for(let seed=1;seed<=100;seed++){const s=new QuestionStream(seed,pace,roots),q=s.nextAt(level);assert(!roots.includes(q.text));assert(q.d!<=3+1e-9);}
const small=new QuestionStream(42,undefined,[]),seen=new Set<string>();
assert.throws(()=>{for(let n=0;n<100;n++)remember(seen,small.nextAt(1));},isQuestionPoolExhausted);assert.equal(seen.size,54);
const stopped=createRun(42,'sprint');for(let n=0;n<60&&!stopped.exhausted;n++)skipQuestion(stopped);assert(stopped.exhausted);const skipped=stopped.skipped;skipQuestion(stopped);assert.equal(stopped.skipped,skipped);
console.log('✓ Hết bảy căn chuyển dạng ngang mức; hết toàn kho dừng có giới hạn, không lặp và không chạy vòng vô hạn');
const server=newRacer('a','A',637,1000),model=new GroupPrediction();
for(let n=0;n<29;n++){
 const snapshot=structuredClone(server);model.sync(snapshot);const before=JSON.stringify(snapshot),command=model.enqueue(String(model.racer!.question.answer),server.questionAt+100);
 assert.equal(JSON.stringify(snapshot),before);const predicted=structuredClone(model.racer);
 raceAnswer(server,command.value!,command.questionId,server.questionAt+100);server.inputSeq=command.seq;
 model.sync(structuredClone(server));assert.deepEqual(model.racer,{...predicted,inputSeq:command.seq});
}
const vp=new VersusPrediction(42,123),authoritative=createRun(42,'versus');
for(let n=0;n<40;n++){const {command}=vp.answer(String(vp.run.question.answer),100);if(n%9===4)vp.acknowledge(command.seq,false,123);else{applyAnswer(authoritative,String(authoritative.question.answer),100);vp.acknowledge(command.seq,true,123);}assert.deepEqual(vp.run.question,authoritative.question);}
console.log('✓ Dự đoán nhóm/1v1 khớp server sau đồng bộ và từ chối thao tác');
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/questionLegacy.json',import.meta.url),'utf8')) as {mode:'sprint'|'blitz'|'versus'|'zen';tier?:number;version?:string;hash:string}[];
for(const f of fixtures){const qs:Question[]=[];for(const seed of [1,42,637,12345]){
 if(f.mode==='zen'){const t=createTower(seed,false);for(let n=0;n<100;n++){const q=towerQuestion(t);qs.push(q);if(n%17===7)loseTowerHeart(t);else climb(t,q.diff,n,800,10000);}}
 else{const r=createRun(seed,f.mode,f.tier,f.version,f.mode==='versus'?'vs5':PREVIOUS_RULESET[f.mode]);for(let n=0;n<40;n++){qs.push(r.question);if(n%11===3)skipQuestion(r);else applyAnswer(r,String(r.question.answer+(n%9===7?1:0)),800);}}
 }assert.equal(createHash('sha256').update(JSON.stringify(qs)).digest('hex'),f.hash,JSON.stringify(f));}
for(const rules of [PREVIOUS_RULESET.sprint,RULESET.sprint])for(const tier of [1,2,3,4,5]){
 const r=createRun(637,'sprint',tier,MASTERY_VERSION,rules),log:RunResult['log']=[];let at=0;
 while(r.correct<20){const q=r.question;at+=100;const skipped=log.length%11===5,typed=skipped?-1:q.answer+(log.length%17===8?1:0);if(skipped)skipQuestion(r);else applyAnswer(r,String(typed),100);log.push({q:q.text,typed,correct:!skipped&&typed===q.answer,skipped,t:at+r.penalty,ms:100});}
 const result:RunResult={mode:'sprint',seed:637,rules,sprintTier:tier,masteryVersion:MASTERY_VERSION,durationMs:at+r.penalty,score:r.score,correct:r.correct,wrong:r.wrong,skipped:r.skipped,penalty:r.penalty,bestCombo:r.bestCombo,maxLevel:r.maxLevel,log};
 const verified=verifyRun(result);assert.equal(verified.rules,rules);assert.equal(verified.score,r.score);assert.throws(()=>verifyRun({...result,rules:'s999'}));
}
console.log(`✓ Giữ nguyên ${fixtures.length} mẫu đề cũ; chấm cả luật trước và mới. Tổng ${checked.toLocaleString('vi-VN')} câu không trùng.`);
