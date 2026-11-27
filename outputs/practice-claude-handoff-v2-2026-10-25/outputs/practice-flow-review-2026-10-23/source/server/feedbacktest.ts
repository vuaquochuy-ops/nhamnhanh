import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { initContacts, normalizeContacts } from './contacts';

const dir = mkdtempSync(join(tmpdir(),'nham-feedback-'));
process.env.DB_PATH = join(dir,'test.sqlite'); process.env.ADMIN_TOKEN = 'thu-feedback-cuc-bo';
// Tài khoản có từ trước vẫn giữ nguyên khi nâng cấp bảng liên hệ riêng.
const db = new DatabaseSync(process.env.DB_PATH);
db.exec('CREATE TABLE users(id TEXT PRIMARY KEY,username TEXT UNIQUE NOT NULL,name TEXT NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL)');
db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('legacy','legacy','Cũ','salt','hash');
const { accountApi } = await import('./accounts');
initContacts(db); initContacts(db);
assert.equal((db.prepare('SELECT username FROM users WHERE id=?').get('legacy') as any).username,'legacy');
const http = createServer((req,res)=>{void accountApi(req,res);});
await new Promise<void>(r=>http.listen(0,'127.0.0.1',r));
const base = `http://127.0.0.1:${(http.address() as any).port}/api/`;
let cookie = '';
async function request(path: string, body?: unknown, admin = false) {
  const r = await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:cookie,...(admin?{Authorization:'Bearer '+process.env.ADMIN_TOKEN}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie')!.split(';')[0];
  return {status:r.status,data:await r.json()};
}
const signup = {username:'with_contact',name:'Thử',password:'test-password-123',email:' player@example.com ',feedbackConsent:true,phone:' +84 (912) 345-678 '};
try {
  assert.equal((await request('admin/contacts')).status,404);
  const saved = await request('register',signup); assert.equal(saved.status,200);
  assert.deepEqual(saved.data.feedbackContact,{email:'player@example.com',phone:'+84912345678'});
  assert.equal(saved.data.user.email,undefined);assert.equal(saved.data.user.phone,undefined);
  const me = await request('me');assert.deepEqual(me.data.feedbackContact,saved.data.feedbackContact);
  // Đăng nhập không đổi liên hệ, kể cả client gửi thêm dữ liệu.
  const login = await request('login',{...signup,email:'changed@example.com'});
  assert.equal(login.data.feedbackContact.email,'player@example.com');
  const blank = await request('register',{username:'without_contact',name:'Trống',password:signup.password});
  assert.equal(blank.status,400);assert.equal(db.prepare('SELECT 1 FROM users WHERE username=?').get('without_contact'),undefined);
  const phoneOnly = await request('register',{username:'phone_only',name:'Điện thoại',password:signup.password,email:'phone-only@example.com',phone:'0912 345 678'});
  assert.equal(phoneOnly.status,200);assert.deepEqual(phoneOnly.data.feedbackContact,{email:null,phone:'0912345678'});
  for(const [username,contact] of [['bad_email',{email:'bad@'}],['bad_phone',{phone:'abc'}],['bad_type',{email:{value:'x@y.z'}}]] as const){
    const bad = await request('register',{username,name:'Sai',password:signup.password,...contact});
    assert.equal(bad.status,400);assert.equal(db.prepare('SELECT 1 FROM users WHERE username=?').get(username),undefined);
  }
  // Lỗi ghi liên hệ không để lại tài khoản đăng ký dở dang.
  db.exec("CREATE TRIGGER reject_feedback BEFORE INSERT ON feedback_contacts BEGIN SELECT RAISE(ABORT,'constraint test'); END");
  assert.equal((await request('register',{...signup,username:'rollback_user'})).status,400);
  assert.equal(db.prepare('SELECT 1 FROM users WHERE username=?').get('rollback_user'),undefined);
  db.exec('DROP TRIGGER reject_feedback');
  const contacts = await request('admin/contacts',undefined,true);
  assert.equal(contacts.status,200);assert.equal(contacts.data.contacts.length,2);
  assert(contacts.data.contacts.some((x:any)=>x.email==='player@example.com' && x.username==='with_contact'));
  // Dữ liệu liên hệ không lẫn vào bảng xếp hạng hoặc báo cáo hành vi.
  for(const path of ['leaderboard?mode=sprint','leaderboard?mode=blitz','leaderboard?mode=zen','leaderboard?mode=nq','admin/research']) {
    const payload = JSON.stringify((await request(path,undefined,path.startsWith('admin/'))).data);
    assert(!payload.includes('player@example.com'));assert(!payload.includes('+84912345678'));
  }
  assert.equal(normalizeContacts({email:'',phone:''}).email,null);
  assert.throws(()=>normalizeContacts({email:'x'.repeat(255)+'@x.y'}));
  console.log('✓ Email khôi phục bắt buộc; liên hệ xin góp ý tự nguyện, chuẩn hóa, rollback và quyền riêng tư');
} finally {
  http.closeAllConnections();await new Promise<void>(r=>http.close(()=>r()));db.close();rmSync(dir,{recursive:true,force:true});
}
