import assert from 'node:assert/strict';
import { RunQueue, type QueueStorage, type QueuedRun, type RunReceipt } from '../src/account/runQueue';
import type { RunResult } from '../src/engine/modes';
class Memory implements QueueStorage {
  data=new Map<string,string>();
  async getItem(k:string){return this.data.get(k)??null;}
  async setItem(k:string,v:string){this.data.set(k,v);}
  async removeItem(k:string){this.data.delete(k);}
  async getAllKeys(){return [...this.data.keys()];}
}
const result:RunResult={mode:'blitz',seed:42,rules:'b4',durationMs:60000,correct:1,wrong:0,skipped:0,penalty:0,score:1,bestCombo:1,maxLevel:1,log:[{q:'1 + 1',typed:2,correct:true,t:1,ms:1}]};
const row=(id:string,userId:string|null=null):QueuedRun=>({id,userId,ticket:id,result,ranked:true,status:'pending',created:1});
const storage=new Memory();let online=false;let user:string|null=null;let rejected=true;
const calls:string[]=[];
const queue=new RunQueue(storage,async(path,body)=>{
  const b=body as {ticket?:string;id?:string};const id=b.ticket??b.id!;calls.push(id);
  if(!online)throw new Error('Mất mạng');
  if(id==='reject'&&rejected)throw Object.assign(new Error('Luật cũ'),{status:409});
  return {status:user?'account':'guest',ranked:path==='runs'} satisfies RunReceipt;
});
await queue.put(row('good'));await queue.put(row('reject'));await queue.put(row('other','other-user'));
await queue.flush(null);assert.equal((await queue.list()).length,3);assert.deepEqual((await queue.list())[0].result.log,result.log);
online=true;const guest=await queue.flush(null);assert.equal(guest.get('good')?.status,'guest');assert.equal((await queue.list()).find(x=>x.id==='reject')?.status,'rejected');assert.equal(calls.includes('other'),false);
const before=calls.length;await queue.flush(null);assert.equal(calls.length,before,'không gửi lại ván khách đã giữ và ván bị từ chối vô hạn');
user='my-user';const claimed=await queue.flush(user);assert.equal(claimed.get('good')?.status,'account');assert.equal((await queue.list()).some(x=>x.id==='good'),false);assert.equal((await queue.list()).find(x=>x.id==='reject')?.userId,null);
rejected=false;await queue.flush(user,true);assert.equal((await queue.list()).some(x=>x.id==='reject'),false);
await queue.put({...row('offline-example'),ticket:null,ranked:false});const imported=await queue.flush(user);assert.equal(imported.get('offline-example')?.ranked,false);
await storage.setItem('pending-account-runs:v1',JSON.stringify([{userId:user,ticket:'old',result}]));await queue.migrate();assert.equal(await storage.getItem('pending-account-runs:v1'),null);assert.ok((await queue.list()).some(x=>x.id==='old'));
await Promise.all([queue.flush(user),queue.put(row('new-while-flushing'))]);assert.ok((await queue.list()).some(x=>x.id==='new-while-flushing'),'lưu ván mới không bị ghi đè bởi đồng bộ');
await queue.flush(user);assert.deepEqual((await queue.list()).map(x=>x.id),['other']);
// Mất mạng trong lúc đăng nhập vẫn gắn người nhận; tài khoản kế tiếp không gửi nhầm ván đó.
await queue.put(row('bound'));online=false;await queue.flush(user);assert.equal((await queue.list()).find(x=>x.id==='bound')?.userId,user);
user='new-user';online=true;const length=calls.length;await queue.flush(user);assert.equal(calls.length,length);
const oldResponse = new RunQueue(storage, async () => ({ ok: true } as unknown as RunReceipt));
await oldResponse.put(row('rollout'));await oldResponse.flush(null);
assert.equal((await oldResponse.list()).find(x => x.id === 'rollout')?.status, 'pending', 'server cũ không làm mất ván trong đợt cập nhật');
await oldResponse.bindGuestRowsToOwner('signed-out-user');
assert.equal((await oldResponse.list()).find(x => x.id === 'rollout')?.userId,'signed-out-user');
const callsBeforeSwitch=calls.length;await queue.flush('new-user');
assert.equal(calls.length,callsBeforeSwitch,'ván khách cũ không được gửi bằng tài khoản kế tiếp');
await queue.put({...row('server-bug'),status:'rejected',reason:'usesSkillLadder is not defined'});
await queue.migrate();assert.equal((await queue.list()).find(x=>x.id==='server-bug')?.status,'pending');
user=null;await queue.flush(user);assert.equal((await queue.list()).find(x=>x.id==='server-bug')?.status,'guest');
console.log('PASS: nhật ký bền vững, khách → tài khoản, cô lập người nhận, lỗi từng ván, gửi lại, di chuyển hàng đợi cũ, lưu/đồng bộ đồng thời.');
// Một HTTP chưa trả lời không được trì hoãn việc ghi bền vững ván mới.
const slowStorage=new Memory();let release!:()=>void,started!:()=>void;
const waiting=new Promise<void>(resolve=>{release=resolve;}),sending=new Promise<void>(resolve=>{started=resolve;});
const slowQueue=new RunQueue(slowStorage,async()=>{started();await waiting;return {status:'account',ranked:true};});
await slowQueue.put(row('old-slow','owner'));const flushing=slowQueue.flush('owner');await sending;
await slowQueue.put(row('durable-new','owner'));
assert.ok(await slowStorage.getItem('pending-run:v2:durable-new'),'ván mới đã ghi trước khi HTTP cũ kết thúc');
release();await flushing;assert.ok((await slowQueue.list()).some(r=>r.id==='durable-new'));

// Xóa tài khoản lúc HTTP đang gửi không được tạo lại nhật ký của tài khoản đó.
const deletedStorage=new Memory();let deletedRelease!:()=>void,deletedStarted!:()=>void;
const deletedWait=new Promise<void>(r=>{deletedRelease=r;}),deletedSending=new Promise<void>(r=>{deletedStarted=r;});
const deletedQueue=new RunQueue(deletedStorage,async()=>{deletedStarted();await deletedWait;throw Error('Mất mạng');});
await deletedQueue.put(row('deleted-pending','deleted-owner'));await deletedQueue.put(row('keep-other','other-owner'));
const deletingFlush=deletedQueue.flush('deleted-owner');await deletedSending;await deletedQueue.forgetOwner('deleted-owner');deletedRelease();await deletingFlush;
await deletedQueue.put(row('late-old-screen','deleted-owner'));await deletedQueue.put(row('new-guest'));
await deletedQueue.flush('deleted-owner');
assert.deepEqual((await deletedQueue.list()).map(x=>x.id),['keep-other','new-guest']);
console.log('PASS: xóa tài khoản không làm sống lại ván chờ mạng và không xóa ván người khác.');

// Tower storage keeps play correlation through reload and classifies retry stage,
// without letting a failing measurement observer affect a successful upload.
const ts=new Memory(),notes:any[]=[],tr={...result,mode:'zen' as const,rules:'t4',telemetryPlay:'f'.repeat(32)},trRow={...row('tower-measure','tower-owner'),result:tr};let failTower=true;
const tq=new RunQueue(ts,async(path)=>{if(path==='tower-chunk'&&failTower)throw Object.assign(Error('private URL must not be logged'),{status:503});return {status:'account',ranked:true};},(_r,note)=>notes.push(note));
await tq.put(trRow);assert.equal((await tq.list())[0].result.telemetryPlay,tr.telemetryPlay);await tq.flush('tower-owner');assert.equal((await tq.list())[0].status,'pending');assert.equal(notes.at(-1).stage,'chunk');assert.equal(notes.at(-1).code,503);assert(!JSON.stringify(notes).includes('private'));
failTower=false;await tq.flush('tower-owner');assert.equal((await tq.list()).length,0);assert.equal(notes.at(-1).state,'confirmed');
const robust=new RunQueue(new Memory(),async()=>({status:'account',ranked:true}),()=>{throw Error('measurement failure');});await robust.put(trRow);assert.equal((await robust.flush('tower-owner')).get(trRow.id)?.status,'account');
console.log('PASS tower queue: play correlation survives compact storage; stage/code only; retries resolve; observers cannot block persistence.');
