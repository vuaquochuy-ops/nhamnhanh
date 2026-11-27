import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { RESET_TTL } from './passwordReset';

const dir = mkdtempSync(join(tmpdir(), 'nham-reset-'));
process.env.DB_PATH = join(dir, 'test.sqlite');
process.env.ADMIN_TOKEN = 'quan-tri-thu-nghiem';
const { accountApi } = await import('./accounts');
const http = createServer((req,res) => { void accountApi(req,res); });
await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${(http.address() as {port:number}).port}/api/`;
const db = new DatabaseSync(process.env.DB_PATH);
async function request(path: string, data?: unknown, cookie = '', admin = false) {
  const res = await fetch(base+path,{method:data === undefined ? 'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:cookie,...(admin ? {Authorization:'Bearer '+process.env.ADMIN_TOKEN} : {})},body:data === undefined ? undefined:JSON.stringify(data)});
  return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0] ?? ''};
}
const getToken = (url: string) => new URLSearchParams(new URL(url).hash.slice(1)).get('reset')!;
try {
  const a=await request('register',{username:'quen_mat_khau', email: 'quen_mat_khau@example.com',name:'Thử đặt lại',password:'mat-khau-cu-123'});
  const b=await request('register',{username:'tai_khoan_khac', email: 'tai_khoan_khac@example.com',name:'Người khác',password:'mat-khau-khac-123'});
  assert.equal(a.status,200);assert.equal(b.status,200);
  const uid=a.data.user.id, other=b.data.user.id;
  db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,floor,created,rules) VALUES(?,?,?,?,?,?,?,?,?,?)')
    .run('ky-luc-thu',uid,'blitz',1500,1500,20,60000,1,Date.now(),'b7');
  db.prepare('INSERT INTO ratings(user_id,rho,n,updated) VALUES(?,?,?,?)').run(uid,1.6,65,Date.now());
  const beforeRecords=(await request('me',undefined,a.cookie)).data;
  const otherHash=db.prepare('SELECT hash FROM users WHERE id=?').get(other)!.hash;
  assert.equal((await request('admin/password-reset',{username:'quen_mat_khau'})).status,404);
  assert.equal((await request('admin/password-reset',{username:'khong_ton_tai'},'',true)).status,404);
  assert.equal((await request('admin/password-reset',{username:'<script>'},'',true)).status,400);
  const first=await request('admin/password-reset',{username:' QUEN_MAT_KHAU '},'',true);
  assert.equal(first.status,200);assert.equal(first.data.username,'quen_mat_khau');
  assert.ok(first.data.expires>Date.now()+RESET_TTL-5000);
  const token1=getToken(first.data.url);
  assert.match(token1,/^[a-f0-9]{64}$/);
  assert.equal(new URL(first.data.url).search,'');
  const stored=db.prepare('SELECT * FROM password_resets WHERE user_id=?').get(uid)!;
  assert.equal(stored.token_hash,createHash('sha256').update(token1).digest('hex'));
  assert.equal(JSON.stringify(stored).includes(token1),false);
  assert.equal((await request('me',undefined,a.cookie)).data.user.id,uid,'Tạo link chưa đăng xuất người chơi');
  assert.equal((await request('password-reset-info',{token:token1})).data.username,'quen_mat_khau');
  const second=await request('admin/password-reset',{username:'quen_mat_khau'},'',true);
  const token2=getToken(second.data.url);
  assert.equal((await request('reset-password',{token:token1,password:'mat-khau-moi-123'})).status,400,'Link cũ không còn dùng được');
  assert.equal((await request('reset-password',{token:token2,password:'ngan'})).status,400);
  assert.equal((await request('password-reset-info',{token:token2})).status,200,'Nhập chưa hợp lệ không tiêu thụ link');
  db.prepare('UPDATE password_resets SET expires=? WHERE user_id=?').run(Date.now()-1,uid);
  assert.equal((await request('password-reset-info',{token:token2})).status,400);
  assert.equal((await request('reset-password',{token:token2,password:'mat-khau-moi-123'})).status,400);
  const third=await request('admin/password-reset',{username:'quen_mat_khau'},'',true),token3=getToken(third.data.url);
  const races=await Promise.all([request('reset-password',{token:token3,password:'mat-khau-moi-123'}),request('reset-password',{token:token3,password:'mat-khau-moi-123'})]);
  assert.deepEqual(races.map(x=>x.status).sort(),[200,400],'Một link chỉ đổi được đúng một lần, kể cả đồng thời');
  assert.equal((await request('password-reset-info',{token:token3})).status,400);
  assert.equal((await request('reset-password',{token:token3,password:'mat-khau-tiep-123'})).status,400);
  assert.equal((await request('me',undefined,a.cookie)).data.user,null,'Phiên cũ của đúng người chơi hết hiệu lực');
  assert.equal((await request('me',undefined,b.cookie)).data.user.id,other,'Tài khoản khác vẫn đăng nhập');
  assert.equal(db.prepare('SELECT hash FROM users WHERE id=?').get(other)!.hash,otherHash);
  assert.equal((await request('login',{username:'quen_mat_khau',password:'mat-khau-cu-123'})).status,401);
  const login=await request('login',{username:'quen_mat_khau',password:'mat-khau-moi-123'});
  assert.equal(login.status,200);assert.equal(login.data.user.id,uid);
  assert.deepEqual(login.data.records,beforeRecords.records,'Kỷ lục không thay đổi');
  assert.deepEqual(login.data.rating,beforeRecords.rating,'NQ không thay đổi');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get()!.n,2,'Không tạo tài khoản thay thế');
  assert.equal((await request('reset-password',{token:'x',password:'mat-khau-moi-123'})).status,400);
  assert.equal((await request('reset-password',null)).status,400);
  assert.equal((await request('reset-password',undefined)).status,404,'GET không được đổi mật khẩu');
  console.log('✓ Quản trị được bảo vệ; link băm, hết hạn, thay link và dùng một lần kể cả đồng thời');
  console.log('✓ Mật khẩu cũ hết hiệu lực; phiên đúng người bị thu hồi; người khác, kỷ lục và NQ giữ nguyên');
} finally {
  await new Promise<void>(resolve=>http.close(()=>resolve()));db.close();rmSync(dir,{recursive:true,force:true});
}
