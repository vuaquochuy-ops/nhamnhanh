import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { derivePassword } from './passwordReset';

const dir = mkdtempSync(join(tmpdir(), 'nham-recovery-'));
process.env.DB_PATH = join(dir, 'test.sqlite');
process.env.ADMIN_TOKEN = 'quan-tri-gia-lap';
const letters: { to: string[]; subject: string; text: string }[] = [];
let rejectMail = false;
const mail = createServer(async (req, res) => {
  const chunks: Buffer[] = []; for await (const chunk of req) chunks.push(chunk);
  if (rejectMail) { res.writeHead(500); res.end('{}'); return; }
  letters.push(JSON.parse(Buffer.concat(chunks).toString())); res.writeHead(200); res.end('{"id":"thu-gia-lap"}');
});
await new Promise<void>(r => mail.listen(0, '127.0.0.1', r));
process.env.RESEND_API_KEY = 'chi-dung-gia-lap'; process.env.ACCOUNT_MAIL_FROM = 'Nhẩm Nhanh <test@example.com>';
process.env.ACCOUNT_MAIL_TEST_URL = `http://127.0.0.1:${(mail.address() as { port: number }).port}`;
const { accountApi } = await import('./accounts');
const http = createServer((req, res) => { void accountApi(req, res); });
await new Promise<void>(r => http.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${(http.address() as { port: number }).port}/api/`;
const db = new DatabaseSync(process.env.DB_PATH);
function client(ip: string) {
  let cookie = '';
  return async (path: string, data?: unknown, language='vi') => {
    const r = await fetch(base + path, { method: data === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', 'X-Nham-Client': '1', 'Accept-Language': language, 'X-Forwarded-For': ip, Cookie: cookie }, body: data === undefined ? undefined : JSON.stringify(data) });
    if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie')!.split(';')[0];
    return { status: r.status, data: await r.json() };
  };
}
const a = client('test-a'), b = client('test-b'), guest = client('test-guest'), publicRequest = client('test-public');
try {
  const oldHash = (await derivePassword('legacy-password', 'legacy-salt')).toString('hex');
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('legacy', 'legacy', 'Cũ', 'legacy-salt', oldHash);
  const { initRecovery } = await import('./recovery');
  const migrated = new DatabaseSync(':memory:');
  migrated.exec("CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users VALUES('old'); CREATE TABLE recovery_emails(user_id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,verified INTEGER NOT NULL); INSERT INTO recovery_emails VALUES('old','old@example.com',123)");
  initRecovery(migrated); initRecovery(migrated);
  assert.equal(migrated.prepare('SELECT created FROM recovery_emails').get()!.created, 123); migrated.close();
  assert.equal((await guest('recovery-email', { email: 'x@example.com' })).status, 401);
  assert.equal((await guest('admin/recovery-emails')).status, 404);
  assert.equal((await guest('register', { name: 'Mới', password: 'password-123' })).status, 400);
  delete process.env.RESEND_API_KEY;
  const saved = await a('register', { name: 'Người chơi', password: 'password-123', email: ' Player@Example.com ' });
  assert.equal(saved.status, 200); assert.match(saved.data.user.username, /^nn_[a-f0-9]{16}$/);
  const uid = saved.data.user.id, username = saved.data.user.username;
  assert.equal(saved.data.recovery.email, 'player@example.com'); assert.equal(saved.data.recovery.promptDue, false);
  assert.equal(saved.data.recovery.mailReady, false); assert.equal(letters.length, 0, 'Lưu email không gửi thư hay cần dịch vụ thư');
  assert.equal(saved.data.feedbackContact, null, 'Email bắt buộc không tự dùng xin góp ý');
  assert.equal((await a('email-prompt', {})).data.show, false, 'Có email thì không hỏi lại');
  await a('logout', {});
  assert.equal((await a('login', { username: ' PLAYER@EXAMPLE.COM ', password: 'password-123' })).data.user.id, uid);
  assert.equal((await b('login', { username, password: 'password-123' })).data.user.id, uid, 'Tên đăng nhập cũ vẫn dùng được');
  assert.equal((await guest('register', { name: 'Trùng', password: 'password-123', email: 'player@example.com' })).status, 400);
  const old = await guest('login', { username: 'legacy', password: 'legacy-password' }); assert.equal(old.data.user.id, 'legacy');
  const prompts = await Promise.all([guest('email-prompt', {}), guest('email-prompt', {})]);
  assert.deepEqual(prompts.map(p => p.data.show).sort(), [false, true]);
  await guest('logout', {}); await guest('login', { username: 'legacy', password: 'legacy-password' });
  assert.equal((await guest('email-prompt', {})).data.show, false, 'Không lặp popup sau đăng nhập lại');
  assert.equal((await guest('recovery-email', { email: 'player@example.com' })).status, 400, 'Không chiếm email tài khoản khác');
  assert.equal((await guest('recovery-email', { email: 'sai-email' })).status, 400);
  assert.equal((await guest('recovery-email', { email: ' Legacy@Example.com ' })).status, 200);
  assert.equal((await guest('me')).data.user.id, 'legacy', 'Thêm email giữ nguyên tài khoản cũ');
  assert.equal((await guest('me')).data.recovery.email, 'legacy@example.com'); assert.equal(letters.length, 0);
  const privateView = await fetch(base + 'admin/recovery-emails', { headers: { Authorization: 'Bearer ' + process.env.ADMIN_TOKEN } });
  assert.equal(privateView.status, 200); assert.equal((await privateView.json()).accounts.find((x: any) => x.username === username).email, 'player@example.com');
  const { createPasswordReset } = await import('./passwordReset');
  const oldLink = createPasswordReset(db, { username: 'legacy' });
  const oldToken = new URLSearchParams(new URL(oldLink.url).hash.slice(1)).get('reset');
  assert.equal((await guest('recovery-email', { email: 'new-legacy@example.com' })).status, 200);
  assert.equal((await publicRequest('password-reset-info', { token: oldToken })).status, 400, 'Sửa email thu hồi link gửi tới email cũ');
  await guest('logout', {});
  assert.equal((await guest('login', { username: 'legacy@example.com', password: 'legacy-password' })).status, 401);
  assert.equal((await guest('login', { username: 'new-legacy@example.com', password: 'legacy-password' })).data.user.id, 'legacy');
  db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,floor,created,rules) VALUES(?,?,?,?,?,?,?,?,?,?)')
    .run('record', uid, 'blitz', 2000, 2000, 20, 60000, 1, Date.now(), 'b7');
  db.prepare('INSERT INTO ratings VALUES(?,?,?,?)').run(uid, 1.5, 65, Date.now());
  const before = (await a('me')).data;
  assert.equal((await publicRequest('forgot-password', { email: 'player@example.com' })).status, 503, 'Thiếu dịch vụ thư không báo đã gửi');
  process.env.RESEND_API_KEY = 'chi-dung-gia-lap';
  const absent = await publicRequest('forgot-password', { email: 'nobody@example.com' });
  const present = await publicRequest('forgot-password', { email: 'player@example.com' });
  assert.deepEqual(present, absent, 'Không lộ email có tài khoản hay không');
  for (let i = 0; i < 40 && !letters.at(-1)?.text.includes('#reset='); i++) await new Promise(r => setTimeout(r, 25));
  const text = letters.at(-1)!.text;
  assert.ok(text.includes(username)); const token = text.match(/#reset=([a-f0-9]{64})/)![1];
  assert.equal((await publicRequest('reset-password', { token, password: 'new-password-123' })).status, 200);
  assert.equal((await a('me')).data.user, null); assert.equal((await b('me')).data.user, null);
  assert.equal((await guest('me')).data.user.id, 'legacy', 'Không đăng xuất tài khoản khác');
  assert.equal((await b('login', { username: 'player@example.com', password: 'password-123' })).status, 401);
  const back = await b('login', { username: 'player@example.com', password: 'new-password-123' });
  assert.equal(back.data.user.id, uid); assert.deepEqual(back.data.records, before.records); assert.deepEqual(back.data.rating, before.rating);
  for (const path of ['leaderboard?mode=blitz', 'leaderboard?mode=nq']) assert.ok(!JSON.stringify((await publicRequest(path)).data).includes('player@example.com'));
  assert.equal(letters.length, 1, 'Chỉ gửi thư khi người chơi yêu cầu quên mật khẩu');
  const english=await publicRequest('forgot-password',{email:'new-legacy@example.com'},'en');assert.equal(english.status,200);
  for(let i=0;i<40&&letters.length<2;i++)await new Promise(r=>setTimeout(r,25));
  assert.equal(letters.at(-1)!.subject,'Recover your Nhẩm Nhanh account');assert.match(letters.at(-1)!.text,/Set a new password here/);assert.match(letters.at(-1)!.text,/Your username: legacy/);
  console.log('✓ Email lưu trực tiếp, đăng nhập ngay, không cần mã/thư; chống trùng, sửa email và popup một lần');
  console.log('✓ Reset qua email giữ ID/kỷ lục/NQ; không lộ email; tài khoản cũ và migration giữ dữ liệu');
} finally {
  const{accountMailStatus}=await import('./mail');for(let n=0;n<100&&accountMailStatus().pending;n++)await new Promise(r=>setTimeout(r,25));
  http.closeAllConnections(); mail.closeAllConnections();
  await Promise.all([new Promise<void>(r => http.close(() => r())), new Promise<void>(r => mail.close(() => r()))]);
  db.close(); rmSync(dir, { recursive: true, force: true });
}
