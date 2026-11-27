// Nhắc cập nhật app: luật quyết định nhắc mềm/bắt buộc/không nhắc (Huy duyệt M1 + B1, 18/11).
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
(async()=>{
 const r=await esbuild.build({entryPoints:[path.join(root,'src/update/appUpdate.ts')],bundle:true,write:false,format:'cjs',platform:'node'});
 const box={module:{exports:{}}};vm.runInNewContext(r.outputFiles[0].text,box);const u=box.module.exports;
 assert(u.compareVersions('1.0.10','1.0.2')>0);assert.equal(u.compareVersions('1.0','1.0.0'),0);assert(u.compareVersions('1.0.1','1.0.2')<0);
 const ios=(rule,current='1.0.1')=>u.updateDecision({ios:rule},'ios',current);
 assert.equal(ios({latest:'1.0.1'}).mode,'none','cùng bản: không nhắc');
 assert.equal(ios({latest:'1.0.2'}).mode,'soft');assert.equal(ios({latest:'1.0.2'}).store,u.IOS_STORE_URL);
 assert.deepEqual({...ios({latest:'1.0.2',minimum:'1.0.2'})},{mode:'force',current:'1.0.1',latest:'1.0.2',store:u.IOS_STORE_URL});
 assert.equal(ios({minimum:'1.0.2'}).latest,'1.0.2','thiếu latest vẫn báo bản tối thiểu');
 assert.equal(ios({latest:'1.0.3',minimum:'1.0.2'},'1.0.2').mode,'soft','đạt tối thiểu, dưới mới nhất: nhắc mềm');
 assert.equal(ios({latest:'1.0.2',minimum:'1.0.0'}).mode,'soft','nới tối thiểu thì chỉ nhắc mềm');
 assert.equal(ios({latest:'1.0.3'},'1.0.3').mode,'none');assert.equal(ios({latest:'1.0.2'},'1.1.0').mode,'none','bản mới hơn không bị nhắc');
 // An toàn: dữ liệu lạ / sai nền tảng / cửa hàng lạ không chặn ai.
 for(const bad of [null,'x',42,{},{ios:null},{ios:{latest:'abc'}},{ios:{minimum:'1.0.2;x'}},{android:{minimum:'9.9'}}])assert.equal(u.updateDecision(bad,'ios','1.0.1').mode,'none');
 assert.equal(u.updateDecision({ios:{minimum:'9'}},'ios',undefined).mode,'none','không đọc được bản trên máy: không chặn');
 assert.equal(u.updateDecision({ios:{minimum:'9'}},'web','1.0.1').mode,'none');
 assert.equal(ios({latest:'1.0.2',store:'https://evil.example/x'}).store,u.IOS_STORE_URL,'link lạ thay bằng App Store');
 assert.equal(u.updateDecision({android:{minimum:'9'}},'android','1.0.1').mode,'none','Android chưa có link cửa hàng: không chặn');
 assert.equal(u.updateDecision({android:{minimum:'9',store:'https://play.google.com/store/apps/details?id=com.nhamnhanh.app'}},'android','1.0.1').mode,'force');
 // Để mai nha: 3 ngày, bản mới hơn thì nhắc lại ngay.
 const now=1_000_000;assert(u.snoozed({latest:'1.0.2',until:now+1},'1.0.2',now));assert(!u.snoozed({latest:'1.0.2',until:now+1},'1.0.3',now));
 assert(!u.snoozed({latest:'1.0.2',until:now},'1.0.2',now));assert(!u.snoozed({latest:'1.0.2',until:now+u.SNOOZE_MS*5},'1.0.2',now),'hạn quá xa (đồng hồ sai) bỏ qua');
 assert.equal(u.updateMessage({message:{vi:' Có quà ',en:'Gift'}},'vi'),'Có quà');assert.equal(u.updateMessage({message:{vi:'x'.repeat(201)}},'vi'),null);assert.equal(u.updateMessage({},'en'),null);
 assert.equal(u.updateConfigUrl({site:'https://staging.nhamnhanh.com/'},600000),'https://staging.nhamnhanh.com/app-update.json?t=2');
 assert.equal(u.updateConfigUrl({},0),'https://nhamnhanh.com/app-update.json?t=0');
 // File production lúc đầu không nhắc ai.
 const prod=JSON.parse(fs.readFileSync(path.join(root,'public/app-update.json'),'utf8'));
 for(const v of ['1.0.1','1.0.2'])assert.equal(u.updateDecision(prod,'ios',v).mode,'none','file mặc định không nhắc');
 const gate=fs.readFileSync(path.join(root,'src/update/AppUpdateGate.tsx'),'utf8');
 assert(/Platform\.OS === 'web'\) return/.test(gate),'web không gọi');assert(!/reloadAsync|fetchUpdateAsync/.test(gate));
 const en=require('../src/i18n/en.json');for(const k of ['Cập nhật đi mà…','Để mai nha 😢','Bản này cũ quá rồi 💧','Cập nhật đi mà 🙏🏻','Bạn đang dùng {current} · Bản mới {latest}'])assert(en[k],k);
 console.log('PASS app update: soft/force/none, safe defaults, trusted store, snooze 3 days, config URL, default file off, EN copy');
})().catch(e=>{console.error(e);process.exitCode=1});
