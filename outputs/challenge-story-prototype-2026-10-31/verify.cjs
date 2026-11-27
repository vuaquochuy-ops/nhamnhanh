const assert=require('node:assert/strict');
const {initial,transition,verdict,story}=require('./model.cjs');
let s=initial();const go=(t,p)=>s=transition(s,t,p);
const original=JSON.stringify(s);go('open');assert.equal(JSON.stringify(s),original,'Cannot skip sending a challenge');
go('challenge');go('send');assert.equal(s.stage,'message');assert.equal(s.receiver,1);go('open');go('later');assert.equal(s.stage,'later');go('resume');go('accept');
assert.equal(s.index,0);assert.equal(s.history.length,0);go('key',{key:'5'});assert.equal(s.index,0);go('key',{key:'6'});for(const key of '63132')go('key',{key});
assert.equal(s.scores[1],39000);assert.equal(verdict(s).delta,4000);assert.equal(s.history.length,1);
go('challenge-next');assert.equal(s.sender,1);assert.equal(s.receiver,2);assert.equal(s.scores[s.sender],39000);go('send');go('open');go('accept');for(const key of '5663132')go('key',{key});
assert.equal(s.scores[2],40200);assert.equal(verdict(s).won,false);assert.equal(verdict(s).amount,'1,20');assert.equal(s.history.length,2);
go('reply');assert.equal(s.stage,'reply');go('send-reply');assert.equal(s.stage,'result');go('retry');for(const key of '5663132')go('key',{key});
assert.equal(s.scores[2],38400);assert.equal(verdict(s).won,true);assert.equal(s.history.length,2);assert.match(story(s),/Chi đã vượt Bình/);
for(const wrongs of [1,2,3]){
 s=initial();go('challenge');go('send');go('open');go('accept');
 for(let n=0;n<wrongs;n++)for(const key of '55')go('key',{key});
 for(const key of '5663132')go('key',{key});
 assert.equal(s.scores[1],39000+wrongs*2000);assert.equal(verdict(s).tied,wrongs===2);assert.equal(verdict(s).won,wrongs===1);
}
console.log(JSON.stringify({result:'PASS',checks:['directed story without actor selection','later/resume preserves challenge','complete answers required','B result 39s beats Huy 43s','next challenge belongs to Bình at 39s','Chi close loss 40.2s, retry win 38.4s','reply returns to result','unique recipient history across retry','wrong answer +2s, win/tie/loss correct']},null,2));
