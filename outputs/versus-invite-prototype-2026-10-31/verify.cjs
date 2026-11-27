const assert=require('node:assert/strict');
const {initial,apply}=require('./model.cjs');
function prepare(scenario='online'){
 let s=initial(scenario);const act=(type,p)=>s=apply(s,type,p);
 act('create');act('send');act('open',{actor:'B',invite:'invite-1'});act('name',{value:'Bình'});
 return {act,get:()=>s};
}
function play(r,host,match){r.act('ready');r.act('ready',{actor:host});for(let n=0;n<3;n++)r.act('tick',{match});for(const key of '5663132')r.act('key',{key});}
let r=prepare();assert.equal(r.get().edges.length,0);r.act('join');assert.equal(r.get().edges.length,0);
r.act('ready');r.act('ready',{actor:'A'});for(let n=0;n<3;n++)r.act('tick',{match:'match-1'});
r.act('key',{key:'5'});assert.equal(r.get().edges.length,0);r.act('key',{key:'6'});assert.equal(r.get().edges.length,1);
for(const key of '63132')r.act('key',{key});
r.act('create');r.act('send');r.act('open',{actor:'C',invite:'invite-2'});r.act('name',{value:'Chi'});r.act('join');play(r,'B','match-2');
assert.deepEqual(r.get().edges.map(e=>[e.parent,e.child,e.generation]),[['A','B',1],['B','C',2]]);
play(r,'B','match-3');assert.equal(r.get().edges.length,2,'Replay must not mint another acquisition');
r=prepare('expired');r.act('join');assert.equal(r.get().actors.B.screen,'landing');assert.equal(r.get().edges.length,0);
r=prepare('claimed');r.act('join');assert.equal(r.get().actors.B.screen,'landing');assert.equal(r.get().invites[0].guest,'other');
r=prepare('absent');r.act('join');r.act('ready');assert.equal(r.get().matches.length,0);r.act('solo');r.act('return');assert.equal(r.get().actors.B.screen,'solo');r.act('back');assert.equal(r.get().actors.B.screen,'room');assert.equal(r.get().actors.A.online,true);
r=prepare();r.act('switch',{actor:'A'});r.act('cancel');r.act('open',{actor:'B',invite:'invite-1'});r.act('join');assert.equal(r.get().invites[0].guest,null);assert.equal(r.get().edges.length,0);
r=prepare();r.act('join');r.act('open',{actor:'C',invite:'invite-1'});r.act('name',{value:'Chi'});r.act('join');assert.equal(r.get().invites[0].guest,'B');assert.equal(r.get().edges.length,0);
console.log(JSON.stringify({result:'PASS',checks:['A→B→C generations','open/join/digit do not activate','pair accepted answers activate','replay deduplicates','expired/claimed/cancelled links reject','offline cannot start','solo return preserves invite without interrupt','forwarded claimed link cannot create B→C']},null,2));
