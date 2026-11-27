import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initSafety,closeSafety,registerSafetySubject,subjectForAlias,safetyAction,safetyConflict,safetyStatus,issueSafetyTicket,consumeSafetyTicket,safetyAdmin,resolveSafetyReport,safetyDisplayName,safetySuspended,publicBoardSafety,publicRoomSafety,supportRequest,supportReply,markSupportResolved,deleteSafetyOwner} from './safety';
import {makeChallenge,encodeChallenge,decodeChallenge} from '../src/engine/challenge';
import {objectionableName,requirePublicName,safePublicName} from '../src/engine/publicName';
const db=new DatabaseSync(':memory:');initSafety(db);
try{
 // Names may be silly, profane or sexual; race-only filtering is the owner's policy.
 for(const name of ['Nguyễn','Bé lớn','Huy','Mặc','Ngu Ngơ','ABC 123','Vãi Nhẩm','địt mẹ','fuck','shit','cunt','lồn','cặc','đụ má','d.i.t m.e','Nigeria','Niger','Nigerian','Chin','Spicy','mới đến','mọi người','Đạo Phật','🏳️‍🌈 Huy']){
  assert(!objectionableName(name),name);assert.equal(requirePublicName(name),name);assert.equal(safePublicName(name),name);
 }
 for(const name of ['nigger','nigga','n1gg3r','n.i.g.g.e.r','n i g g a','n\u200bigga','ｎｉｇｇｅｒ','chink','wetback','raghead','mọi đen','mọi da đen','khỉ da đen','bọn mọi']){
  assert(objectionableName(name),name);assert.throws(()=>requirePublicName(name),/phân biệt chủng tộc/);assert.equal(safePublicName(name),'Người chơi');
 }
 assert.equal(requirePublicName('f\x00uck'),'fuck','Layout/control cleanup does not add a profanity ban');
 const challenge=makeChallenge({mode:'blitz',seed:42,score:7,log:[{correct:true,t:1000,score:7}]} as any,'Vãi fuck',null),decoded=decodeChallenge(encodeChallenge(challenge));assert.equal(decoded?.name,'Vãi fuck');assert.equal(decoded?.ghost.label,'Vãi fuck');assert.deepEqual(decoded?.ghost.times,[1000]);assert.equal(decoded?.seed,42);
 const a='u:account-a',b='g:guest-b',sa=registerSafetySubject(a,'Huy','group:a'),sb=registerSafetySubject(b,'Minh','group:b');
 assert.equal(subjectForAlias('group:b','Old'),sb);const ticket=issueSafetyTicket(a);assert.equal(consumeSafetyTicket(ticket),a);assert.equal(consumeSafetyTicket(ticket),null);
 assert(!safetyConflict(a,b));safetyAction(a,{action:'block',subject:sb});assert(safetyConflict(a,b));assert(safetyConflict(b,a));assert.equal(safetyStatus(a).blocked.length,1);assert.equal(safetyStatus('u:other').blocked.length,0);
 assert.throws(()=>safetyAction(a,{action:'block',subject:sa}));assert.throws(()=>safetyAction(a,{action:'report',subject:'0'.repeat(64),reason:'name',detail:''}));
 const report=safetyAction(a,{action:'report',subject:sb,reason:'name',detail:'Tên cần xem lại'});assert.equal(safetyAction(a,{action:'report',subject:sb,reason:'name',detail:'duplicate'}).id,report.id);
 assert.equal(safetyAdmin().reports.length,1);resolveSafetyReport({id:report.id,action:'hide_name'});assert.equal(safetyDisplayName(sb,'Minh'),'Người chơi');
 resolveSafetyReport({id:report.id,action:'suspend'});assert(safetySuspended(b));resolveSafetyReport({id:report.id,action:'restore'});assert(!safetySuspended(b));
 const snapshot:any={members:[{id:'b',name:'Minh'}],racers:[{id:'b',name:'Minh',question:{text:'1 + 2'}}]};resolveSafetyReport({id:report.id,action:'hide_name'});
 const safe=publicRoomSafety(snapshot,'group');assert.equal(safe.members[0].name,'Người chơi');assert.equal(safe.members[0].moderationId,sb);assert.equal(safe.racers[0].question.text,'1 + 2');assert.equal(snapshot.members[0].name,'Minh');
 const board=publicBoardSafety({rows:[{id:'account-a',name:'Huy'},{id:'account-c',name:'Lan'}],total:2},null);assert.equal(board.rows[0].moderationId,sa);assert.equal(board.total,2);
 safetyAction(a,{action:'unblock',subject:sb});assert(!safetyConflict(a,b));
 const request=supportRequest({kind:'data',message:'Tôi muốn hỏi về dữ liệu của mình.',email:'hello@example.com',username:'Huy',website:''},'account-a');assert.equal(request.id.length,32);assert.equal(supportReply({id:request.id}).reply,null);
 assert.throws(()=>supportRequest({kind:'bug',message:'too short'}));assert.throws(()=>supportRequest({kind:'bug',message:'Spam automated bot',website:'bot'}));assert.throws(()=>supportRequest({kind:'data',message:'A valid request message',email:'invalid'}));assert.throws(()=>supportReply({id:'x'}));
 markSupportResolved({id:request.id,reply:'Vui lòng xác minh qua luồng khôi phục.'});assert.equal(supportReply({id:request.id}).status,'answered');assert.equal(safetyAdmin().support[0]?.email,'hello@example.com');
 safetyAction(a,{action:'block',subject:sb});deleteSafetyOwner(a);assert.equal(safetyStatus(a).blocked.length,0);assert.equal(safetyAdmin().reports.length,0);assert.throws(()=>supportReply({id:request.id}));assert.equal(safetyDisplayName(sa,'Huy'),'Người chơi');
 console.log('✓ Names, stable subjects, one-use safety tickets, symmetric blocks, private reports, moderation actions, safe archives, support receipts/replies and deletion');
}finally{closeSafety();db.close();}
