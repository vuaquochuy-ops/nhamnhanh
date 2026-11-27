import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {gunzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import {WebSocket} from 'ws';
import {ReportProcess,reportHeapMiB,isReportMemoryError} from './reportProcess';
import {researchReport} from './research';
import {createBackup,backupStatus} from './backup';
import {createRun,applyAnswer} from '../src/engine/run';
import {RULESET,VERSUS_RULESET} from '../src/engine/modes';
import {runInNewContext} from 'node:vm';
import {ADMIN_HTML} from './researchAdmin';
const dir=mkdtempSync(join(tmpdir(),'nham-hardening-')),file=join(dir,'test.sqlite');
const server=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:import.meta.dirname,env:{...process.env,DB_PATH:file,NODE_ENV:'development',PORT:'0',ADMIN_TOKEN:'hardening-local-only'},stdio:['ignore','pipe','pipe']});
let output='';server.stdout.on('data',x=>{output+=x;});server.stderr.on('data',x=>{output+=x;});
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));let base='';
const report=new ReportProcess(file);let db:DatabaseSync|undefined;
try{
 for(let i=0;i<100;i++){const match=output.match(/Kiểm thử ở cổng (\d+)/);if(match){base='http://127.0.0.1:'+match[1];break;}await sleep(30);}
 assert(base,output);
 const request=async(path:string,body?:unknown,cookie='')=>{const r=await fetch(base+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:cookie},body:body===undefined?undefined:JSON.stringify(body)});return {r,body:await r.json()};};
 for(const kind of ['invalid-utf8','oversize','flood']){
  const ws=new WebSocket(base.replace('http','ws'));ws.on('error',()=>{});
  await new Promise<void>((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
  const closed=new Promise<number>(resolve=>ws.once('close',resolve));
  if(kind==='invalid-utf8')ws.send(Buffer.from([255]),{binary:false});
  else if(kind==='oversize')ws.send('x'.repeat(40000));
  else for(let i=0;i<600;i++)if(ws.readyState===WebSocket.OPEN)ws.send('{"t":"unknown"}');
  await Promise.race([closed,sleep(3000).then(()=>{throw Error('Không đóng kết nối lỗi '+kind);})]);
  assert.equal((await fetch(base+'/health')).status,200,kind+' không được làm sập backend');
 }
 console.log('✓ Socket lỗi UTF-8/quá lớn/spam chỉ đóng kết nối vi phạm; backend còn hoạt động.');
 // Một Wi-Fi nhiều người và tracking không được dùng chung ngân sách 120 request cũ.
 for(let i=0;i<160;i++)assert.equal((await request('me')).r.status,200);
 const hex=(n:number)=>n.toString(16).padStart(32,'0'),now=Date.now();
 for(let i=1;i<=140;i++){
  const event={event:hex(i),visitor:hex(1000+i),session:hex(2000+i),play:null,type:'visit',mode:null,occurred:now,version:'distribution-v1',source:{},device:'mobile',data:{}};
  assert.equal((await request('research/events',{events:[event]})).r.status,200);
 }
 db=new DatabaseSync(file);assert.equal(db.prepare('SELECT COUNT(*) n FROM research_events').get()?.n,140);
 const until=Date.now(),expected=researchReport(db,0,until,false,{});
 assert.equal(reportHeapMiB('768'),768);assert.equal(reportHeapMiB('1024'),1024);
 for(const invalid of ['', '0','-1','255','2049','Infinity','768.5','768oops'])assert.equal(reportHeapMiB(invalid),768);
 assert(isReportMemoryError('FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory'));
 assert(!isReportMemoryError('database is locked'));
 const job={kind:'research' as const,since:0,until,afterDistribution:false,filters:{}};
 const first=report.run(job);assert.strictEqual(report.run(job),first,'Cùng bộ lọc phải dùng chung job.');
 const second=report.run({...job,until:until+1}),third=report.run({...job,until:until+2});
 await assert.rejects(report.run({...job,until:until+3}),e=>(e as any).status===503&&/Hàng đợi/.test((e as Error).message));
 assert.deepEqual(await first,JSON.parse(JSON.stringify(expected)));await Promise.all([second,third]);
 const missing=new ReportProcess(join(dir,'private-not-for-logs','missing.sqlite')),logs:string[]=[],originalLog=console.error;
 try{
  console.error=(...args:unknown[])=>logs.push(args.map(String).join(' '));
  await assert.rejects(missing.run(job),e=>(e as any).status===503&&/Không tạo được/.test((e as Error).message));
 }finally{console.error=originalLog;missing.close();}
 assert(logs.some(line=>line.includes('"reason":"failed"')&&line.includes('"heapMiB":768')));
 assert(logs.every(line=>!line.includes(dir)&&!line.includes('private-not-for-logs')&&!line.includes('filters')));
 await assert.rejects(missing.run(job),e=>(e as any).status===503&&/khởi động lại/.test((e as Error).message));
 // Chạy hàm gọi API thật của trang admin: 503 có nguyên nhân không được bị che mất.
 const callSource=ADMIN_HTML.match(/async function call\(path,body\)\{[^\n]+/);assert(callSource);
 let timeoutMs=0,response={ok:false,status:503,json:async()=>({error:'Báo cáo vượt giới hạn bộ nhớ.'})};
 const call=runInNewContext('('+callSource[0]+')',{AbortController,auth:()=>({}),fetch:async()=>response,setTimeout:(_:unknown,ms:number)=>{timeoutMs=ms;return 1;},clearTimeout:()=>{}});
 await assert.rejects(call('research'),/Báo cáo vượt giới hạn bộ nhớ/);assert.equal(timeoutMs,60000);
 response={ok:true,status:200,json:async()=>({error:'fixture'})};assert.deepEqual(await call('research'),{error:'fixture'});
 assert.equal(db.prepare('SELECT COUNT(*) n FROM research_events').get()?.n,140);
 console.log('✓ Báo cáo riêng giữ kết quả/bộ lọc/mẫu số; heap 768 MiB, dedupe/hàng đợi/đóng/lỗi và log không lộ dữ liệu.');
 const start=await request('start',{mode:'sprint'}),ticket=start.body;
 const cookies=start.r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
 db.prepare('UPDATE guest_tickets SET started=? WHERE id=?').run(Date.now()-65000,ticket.id);
 const run=createRun(ticket.seed,'sprint'),log:any[]=[];
 for(let i=0;i<20;i++){const q=run.question;applyAnswer(run,String(q.answer),100);log.push({q:q.text,typed:q.answer,correct:true,t:(i+1)*100,ms:100});}
 const result={mode:'sprint',seed:ticket.seed,rules:RULESET.sprint,durationMs:2000,log};
 db.exec("CREATE TRIGGER simulate_storage_error BEFORE UPDATE OF result ON guest_tickets WHEN NEW.result IS NOT NULL BEGIN SELECT RAISE(ABORT,'database is locked'); END");
 assert.equal((await request('runs',{ticket:ticket.id,result},cookies)).r.status,503);
 assert.equal(db.prepare('SELECT result FROM guest_tickets WHERE id=?').get(ticket.id)?.result,null);
 db.exec('DROP TRIGGER simulate_storage_error');
 assert.equal((await request('runs',{ticket:ticket.id,result},cookies)).r.status,200);
 assert.equal((await request('runs',{ticket:ticket.id,result},cookies)).r.status,200);
 console.log('✓ Lỗi lưu trữ trả 503 để retry; gửi lại cùng ticket không mất hoặc cộng trùng ván.');
 await createBackup(file);const status=backupStatus(file);assert(status);
 const restored=join(dir,'restored.sqlite');writeFileSync(restored,gunzipSync(readFileSync(join(dir,'backups',status.file))));
 const copy=new DatabaseSync(restored,{readOnly:true});assert.equal(copy.prepare('PRAGMA integrity_check').get()?.integrity_check,'ok');assert.equal(copy.prepare('SELECT COUNT(*) n FROM research_events').get()?.n,140);copy.close();
 console.log('✓ Backup nhất quán, nén và khôi phục đủ tracking; không sửa DB nguồn.');
 assert.equal((await fetch(base+'/api/admin/backup/download')).status,404);
 const headers={'Content-Type':'application/json','X-Nham-Client':'1',Authorization:'Bearer hardening-local-only'};
 assert.equal((await fetch(base+'/api/admin/backup',{method:'POST',headers,body:'{}'})).status,200);
 const downloaded=await fetch(base+'/api/admin/backup/download',{headers});assert.equal(downloaded.status,200);assert.equal(downloaded.headers.get('Cache-Control'),'no-store');
 const downloadFile=join(dir,'download.sqlite');writeFileSync(downloadFile,gunzipSync(Buffer.from(await downloaded.arrayBuffer())));
 const downloadDb=new DatabaseSync(downloadFile,{readOnly:true});assert.equal(downloadDb.prepare('SELECT COUNT(*) n FROM research_events').get()?.n,140);downloadDb.close();
 console.log('✓ Tải backup chỉ bằng quyền admin, file restore giữ đầy đủ sự kiện.');
 assert.equal(db.prepare('PRAGMA integrity_check').get()?.integrity_check,'ok');assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 const clients=await Promise.all(['A','B'].map(async name=>{
  const ws=new WebSocket(base.replace('http','ws')),messages:any[]=[];ws.on('message',x=>messages.push(JSON.parse(String(x))));ws.on('error',()=>{});
  await new Promise<void>(r=>ws.once('open',r));ws.send(JSON.stringify({t:'hello',name,rules:VERSUS_RULESET}));
  const wait=async(test:(m:any)=>boolean)=>{for(let i=0;i<200;i++){const value=messages.find(test);if(value)return value;await sleep(15);}throw Error('Hết giờ đợi socket');};
  return {ws,messages,wait};
 }));
 const [a,b]=clients;a.ws.send('{"t":"create"}');const room=await a.wait(m=>m.t==='room');b.ws.send(JSON.stringify({t:'join',code:room.code}));await a.wait(m=>m.t==='room'&&m.players.length===2);
 for(const c of clients)c.ws.send('{"t":"ready","ready":true}');await Promise.all(clients.map(c=>c.wait(m=>m.t==='start')));
 const exited=new Promise<number|null>(r=>server.once('exit',r));server.kill('SIGTERM');
 await Promise.all(clients.map(c=>c.wait(m=>m.t==='cancelled')));for(const c of clients){assert(!c.messages.some(m=>m.t==='end'));c.ws.close();}
 assert.equal(await exited,0);assert.equal(db.prepare('SELECT COUNT(*) n FROM versus_matches').get()?.n,0);
 console.log('✓ Deploy hủy trận đang chạy, không ghi người thắng do đóng server.');
}finally{
 report.close();db?.close();if(server.exitCode===null){server.kill('SIGTERM');await Promise.race([new Promise(r=>server.once('exit',r)),sleep(9000)]);if(server.exitCode===null)server.kill('SIGKILL');}rmSync(dir,{recursive:true,force:true});
}
