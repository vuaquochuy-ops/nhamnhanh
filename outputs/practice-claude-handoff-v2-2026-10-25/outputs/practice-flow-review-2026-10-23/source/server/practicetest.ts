import assert from 'node:assert/strict';
import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import {RULESET} from '../src/engine/modes';
import {contract} from '../src/engine/towerContent';
import {contextFor,groupKey,timingKey,type Attempt,type Context} from '../src/practice/model';
import {assess,assessAll,DAY,hasGameEvidence} from '../src/practice/assessment';
import {fresh,sampleContext,focusPlan,mixedPlan,foundation,summary,nextGroups,tierGroups} from '../src/practice/generator';
import {PracticeSession} from '../src/practice/session';
import {method} from '../src/practice/methods';
const now=Date.now(),base=sampleContext('C6','sprint');let serial=0;
const row=(over:Partial<Attempt>={}):Attempt=>({...base,id:`row-${++serial}`,session:'test',q:`${serial+10} + ${serial+20}`,answer:serial*2+30,typed:0,at:now-100000+serial,ms:1000,status:'correct',mixed:true,source:'game',...over});
function rows(n:number,over:Partial<Attempt>={}){return Array.from({length:n},()=>row(over));}
assert.equal(hasGameEvidence([]),false);assert.equal(hasGameEvidence(rows(2,{source:'focus'})),false);assert.equal(hasGameEvidence(rows(1)),true);assert.equal(hasGameEvidence(rows(1),'blitz'),false);for(const override of [{status:'unanswered' as const},{inputError:true},{interrupted:true},{at:now-31*DAY}])assert.equal(hasGameEvidence(rows(1,override)),false);
assert.equal(assess(rows(1,{status:'wrong'}),base).status,'new');assert.equal(assess(rows(2,{status:'wrong'}),base).status,'accuracy');
assert.equal(assess(rows(2,{status:'skipped'}),base).status,'check');
assert.equal(assess([row({status:'wrong'}),row({status:'skipped'})],base).status,'check');
assert.equal(assess([row({status:'wrong',hint:true})],base).status,'new','one hinted mistake counts as one encounter');
assert.equal(assess([row({status:'wrong'}),row({status:'timedOut'})],base).status,'check');
assert.equal(assess(rows(5,{status:'unanswered'}),base).status,'new');
for(const flag of ['hint','inputError','exactRetry','interrupted'] as const)assert.equal(assess(rows(10,{[flag]:true}),base).n,0,flag);
const ten=[...rows(9),row({status:'wrong'})];assert.equal(assess(ten,base).correct,9);assert.equal(assess(ten,base).stable,false,'same-day success is not stable');
const stable=[...rows(5,{at:now-DAY}),...rows(5)];assert.equal(assess(stable,base).stable,true);
assert.equal(assess([...stable,...rows(30)],base).stable,true,'historical multi-day proof survives current-window turnover');
assert.equal(assess(stable.map(r=>({...r,at:r.at-31*DAY})),base).n,0);
assert.equal(assess(stable.map(r=>({...r,at:r.at-8*DAY})),base).status,'review');
assert.equal(assess([...stable,...rows(2,{status:'wrong'})],base).status,'accuracy');
assert.equal(assess([...stable,...rows(3,{ms:base.targetMs+1})],base).status,'speed');
assert.equal(assess(stable,base).timings[0].ready,true);
assert.equal(assess(stable.map(r=>({...r,ms:undefined})),base).timings.length,0);
assert.equal(assess([...stable,...rows(4,{ms:1000,speedExcluded:true})],base).timings[0].n,5);
const otherBudget={...base,budgetMs:9000,targetMs:9000},bonus={...base,targetMs:Math.round(base.budgetMs*.6),goal:'bonus' as const};
assert.notEqual(timingKey(base),timingKey(otherBudget));assert.notEqual(timingKey(base),timingKey(bonus));
assert.equal(assess([...stable,...rows(2,{...otherBudget,ms:1000}),...rows(3,{...otherBudget,ms:10000})],base).context.targetMs,9000,'recommendation preserves slow context');
assert.equal(assess([...stable,...rows(2,{...otherBudget,ms:1000}),...rows(3,{...otherBudget,ms:10000})],base,'blitz').status,'ready','mode filters only its speed context');
assert.equal(assess(rows(10,{q:'12 + 34'}),base).n,1,'exact variant dedupe');
assert.equal(assess(rows(10,{profile:'hard'}),base).n,0,'profiles separate');
assert.equal(assess(rows(10,{content:'future-content'}),base).n,0,'content versions separate');
assert.equal(assess(rows(10,{at:now+DAY}),base).n,0);
const cleanPlan=focusPlan({...bonus,...{inputError:true,interrupted:true}} as Context,[],45);assert(!('inputError' in cleanPlan.questions[0].context));assert(!('interrupted' in cleanPlan.questions[0].context));
const plan=focusPlan(bonus,[row(),...rows(2,{...sampleContext('C7')})],41);assert.equal(plan.questions.length,6);assert.equal(plan.questions.filter(q=>q.focus).length,4);assert.equal(plan.questions.filter(q=>q.focus&&q.hidden).length,2);assert(plan.questions.filter(q=>q.focus).every(q=>q.context.targetMs===bonus.targetMs&&q.context.goal==='bonus'));
assert.equal(focusPlan(base,[],42).familiarization,true);assert(focusPlan(base,[],42).questions.every(q=>!q.mixed));
assert.equal(focusPlan(base,rows(1,{...sampleContext('C7')}),42).questions[2].context.skill,'C7');
assert.notEqual(groupKey(foundation(sampleContext('X5a'))!),groupKey(sampleContext('X5a')));
assert.deepEqual(nextGroups(2).map(c=>c.skill),['X2','C7','M6']);assert(tierGroups(3).some(c=>c.skill==='M6'));
const mixed=mixedPlan([...rows(2),...rows(2,{...sampleContext('C7')}),...rows(2,{...sampleContext('C8')})],'all',67);assert.equal(mixed.questions.length,8);assert(mixed.questions.some(q=>q.context.skill==='C8'));
let clock=1000;const s=new PracticeSession(plan,'train',()=>clock);assert.equal(s.softMs,bonus.targetMs*1.5);clock+=20000;assert.equal(s.phase,'active','soft time does not end the question');
s.toggleHelp();clock+=10000;assert.equal(s.ms,20000);assert.equal(s.submit(String(s.question.answer)),null);s.toggleHelp();clock+=300;s.submit(String(s.question.answer));assert.equal(s.rows[0].hint,true);assert.equal(s.rows[0].ms,20300);assert.equal(s.rows[0].speedExcluded,true);
const stale=s.inputVersion;s.next();assert.equal(s.key('1',stale),null);assert.equal(s.hint,false);assert.equal(s.paused,false);clock+=1000;
for(const digit of String(s.question.answer))s.key(digit as '1',s.inputVersion);assert.equal(s.rows.length,2);assert.equal(s.rows[1].status,'correct');assert.equal(s.key('1',s.inputVersion),null,'feedback rejects late input');s.next();s.togglePause();clock+=5000;s.togglePause();s.submit(null);assert.equal(s.rows.at(-1)?.speedExcluded,true);
const restart=new PracticeSession(plan,'target',()=>clock);assert.notEqual(restart.inputVersion,s.inputVersion);assert.equal(restart.key('1',s.inputVersion),null);
// Continuous play keeps a single first observation despite retries and step-by-step help.
const retry=new PracticeSession(focusPlan(sampleContext('C7'),[],93),'train',()=>clock),oldVersion=retry.inputVersion;
clock+=100;const wrong=retry.submit(String(retry.question.answer+1));assert(wrong);assert.equal(retry.phase,'active');assert.equal(retry.rows.length,1);
assert.equal(retry.key('0',oldVersion),null);retry.submit(String(retry.question.answer+2));assert.equal(retry.rows.length,1);
retry.submit(String(retry.question.answer));assert.equal(retry.rows.length,1);assert.equal(retry.rows[0].status,'wrong');assert.equal(retry.rows[0].corrected,true);assert.equal(retry.combo,0);
retry.next();retry.toggleHelp();const assistedQ=retry.question.q,frozen=retry.ms;clock+=4000;assert.equal(retry.ms,frozen);retry.completeAssisted();assert.equal(retry.rows.at(-1)!.status,'assisted');const at=retry.index;retry.retrySimilar();assert.equal(retry.index,at);assert.notEqual(retry.question.q,assistedQ);assert.equal(retry.hint,false);assert.equal(retry.ms,0);assert.equal(assess(retry.rows,retry.question.context).correct,0);
const crossMode=[...stable,...rows(4,{mode:'blitz',status:'wrong'}),...rows(4,{...sampleContext('M5'),mode:'zen'})];
for(const scope of ['all','sprint','blitz','zen'] as const)for(const a of assessAll(crossMode,scope))assert.deepEqual(a,assess(crossMode,a.context,scope),'indexed assessment retains cross-mode knowledge and scoped timing');
const grouped=summary([row({status:'wrong',...sampleContext('C7')}),row()]);assert.equal(grouped[0].context.skill,'C7','repeat actual failed group');
let generated=0;
for(const skill of SKILLS){
 for(let i=0;i<12;i++){
  const raw=skill.gen(createRng(500+i)),c=contextFor({...raw,skill:skill.id,d:skill.d,diff:1},'blitz',RULESET.blitz),q=fresh(c,777+i,[raw.text]);assert.notEqual(q.q,raw.text);assert(Number.isSafeInteger(q.answer));assert.equal(q.context.profile,c.profile);assert(method(q).steps.length>0);generated++;
 }
 const c=sampleContext(skill.id);try{assert.equal(focusPlan(c,[],444).questions.length,6,skill.id+' first time has six fresh variants');}catch(e){console.error('Skill pool:',skill.id,c.profile);throw e;}
}
for(const floor of [1,2,7,8,19,20,29,30,39,40,59,60,79,80,99,100,1000]){
 for(let slot=1;slot<=9;slot++){
  const r=contract(floor).rows[slot-1],source=r.profile.ids[0];
  const c:Context={skill:source,content:'tower-content-v1',profile:r.profile.id,mode:'zen',rules:'t4',targetMs:r.profile.seconds*1000,budgetMs:r.profile.seconds*1000,goal:'base',inputMethod:'auto',tower:{floor,slot,profile:r.profile.id,task:r.task,band:r.band,attempt:0,budgetMs:r.profile.seconds*1000,role:r.role,features:''}};
  const q=fresh(c,10000+floor*9+slot);assert.equal(q.context.profile,r.profile.id);if(!r.profile.transform)assert(r.profile.accept({text:q.q,answer:q.answer}));assert(method(q).steps.length>0);
  const bridge=foundation(c);if(bridge)assert.notEqual(groupKey(bridge),groupKey(c));generated++;
 }
}
console.log(`PASS practice rules/session: thresholds, mixed errors, dedupe/windows, stable evidence, exact speed context, hints/pause/stale input, actual failed group, tier types, ${generated} real-engine variants and tower contracts.`);
