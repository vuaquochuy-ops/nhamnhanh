import {hasRecoveryPhones} from './recoveryPhones';
import {createHash,randomBytes} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {normalizeRecoveryRequest} from '../src/engine/accountRecovery';
import {derivePassword} from './passwordReset';
const fail=(message:string,status=400):never=>{throw Object.assign(new Error(message),{status});};
const hex=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
export function initManualRecovery(db:DatabaseSync){
  db.exec(`CREATE TABLE IF NOT EXISTS account_recovery_requests(
    id TEXT PRIMARY KEY,username TEXT NOT NULL,phone TEXT NOT NULL,created INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',user_id TEXT REFERENCES users(id),issued INTEGER,handled INTEGER);
    CREATE INDEX IF NOT EXISTS recovery_request_pending ON account_recovery_requests(status,created);
    CREATE TABLE IF NOT EXISTS account_recovery_limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL,until INTEGER NOT NULL);`);
  if(!db.prepare('PRAGMA table_info(account_recovery_requests)').all().some(c=>c.name==='note'))db.exec("ALTER TABLE account_recovery_requests ADD COLUMN note TEXT NOT NULL DEFAULT ''");
}
/** Không tìm/đổi tài khoản và không gửi tin nhắn từ thông tin người chơi tự khai. */
export function submitRecoveryRequest(db:DatabaseSync,input:any,ip:string,now=Date.now()){
  if(!hex(input?.id))fail('Mã yêu cầu chưa hợp lệ. Hãy tải lại game rồi thử lại.');
  const {username,phone,note}=normalizeRecoveryRequest(input);
  const old=db.prepare('SELECT id,username,phone,note FROM account_recovery_requests WHERE id=?').get(input.id);
  if(old){if(old.username!==username||old.phone!==phone||old.note!==note)fail('Thông tin yêu cầu đã thay đổi. Hãy gửi lại từ form lấy lại tài khoản.');return {ok:true,receipt:String(old.id).slice(0,8).toUpperCase()};}
  // Giữ giới hạn qua deploy, không lưu địa chỉ IP nguyên văn.
  const key=createHash('sha256').update(ip).digest('hex');
  db.prepare('DELETE FROM account_recovery_limits WHERE until<=?').run(now);
  const count=db.prepare(`INSERT INTO account_recovery_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count`).get(key,now+3600000);
  if(Number(count?.count)>10)fail('Bạn đã gửi nhiều yêu cầu. Hãy chờ người làm game tra soát hoặc thử lại sau một giờ.',429);
  const pending=db.prepare("SELECT id FROM account_recovery_requests WHERE lower(username)=lower(?) AND phone=? AND note=? AND status IN ('pending','issued') ORDER BY created DESC LIMIT 1").get(username,phone,note);
  const id=pending?String(pending.id):input.id;
  if(!pending)db.prepare('INSERT INTO account_recovery_requests(id,username,phone,created,note) VALUES(?,?,?,?,?)').run(id,username,phone,now,note);
  return {ok:true,receipt:id.slice(0,8).toUpperCase()};
}
/** Chỉ API quản trị được đọc số điện thoại và các ứng viên để tra soát. */
export function listRecoveryRequests(db:DatabaseSync,status:string,before:string|null){
  if(!['open','done','all'].includes(status)||before!==null&&(!/^\d+$/.test(before)||!Number.isSafeInteger(Number(before))||Number(before)<1))fail('Bộ lọc yêu cầu chưa hợp lệ.');
  const filter=status==='open'?"r.status IN ('pending','issued')":status==='done'?"r.status='done'":'1';
  const rows=db.prepare(`SELECT r.rowid AS cursor,r.id,r.username,r.phone,r.note,r.created,r.status,r.issued,r.handled,u.username AS resolvedUsername,u.name AS resolvedName
    FROM account_recovery_requests r LEFT JOIN users u ON u.id=r.user_id WHERE ${filter} AND r.rowid<? ORDER BY r.rowid DESC LIMIT 51`).all(before===null?Number.MAX_SAFE_INTEGER:Number(before));
  return {requests:rows.slice(0,50),next:rows.length>50?rows[49].cursor:null};
}
export function findRecoveryAccounts(db:DatabaseSync,input:string){
  const query=input.trim();if(query.length<2||query.length>254)fail('Nhập ít nhất 2 ký tự của tên đăng nhập, tên hiển thị hoặc email để tra soát.');
  const like='%'+query.replace(/[\\%_]/g,'\\$&')+'%';
  const phones=hasRecoveryPhones(db);
  const phone=query.replace(/\D/g,'');
  return {accounts:db.prepare(`SELECT u.id,u.username,u.name,c.phone AS oldPhone,e.email${phones?',p.phone AS recoveryPhone':''} FROM users u
    ${phones?'LEFT JOIN recovery_phones p ON p.user_id=u.id':''}
    LEFT JOIN feedback_contacts c ON c.user_id=u.id LEFT JOIN recovery_emails e ON e.user_id=u.id
    WHERE u.username LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\' OR e.email LIKE ? ESCAPE '\\' ${phones?'OR p.phone=?':''} ORDER BY u.username LIMIT 10`).all(...(phones?[like,like,like,phone.length>=9?phone:'']: [like,like,like]))};
}
/** Chỉ cấp sau khi quản trị chọn đúng người và xác nhận đã tra soát; không lưu mật khẩu rõ. */
export async function issueRecoveryPassword(db:DatabaseSync,input:any){
  if(!hex(input?.id)||typeof input?.userId!=='string'||input.confirmed!==true)fail('Chọn đúng tài khoản và xác nhận đã tra soát chủ tài khoản trước khi cấp mật khẩu mới.');
  const request=db.prepare('SELECT status,user_id,issued FROM account_recovery_requests WHERE id=?').get(input.id);
  if(!request)return fail('Không tìm thấy yêu cầu.',404);
  const replace=request.status==='issued'&&input.replace===true&&Number.isSafeInteger(input.issuedAt)&&input.issuedAt===request.issued&&input.userId===request.user_id;
  if(request.status!=='pending'&&!replace)fail('Yêu cầu đã được cấp mật khẩu hoặc đã xử lý. Tải lại danh sách nếu cần cấp lại sau tra soát.',409);
  const user=db.prepare('SELECT id,username,name FROM users WHERE id=?').get(input.userId);
  if(!user)return fail('Không tìm thấy tài khoản đã chọn.',404);
  const password='NN-'+randomBytes(12).toString('base64url'),salt=randomBytes(16).toString('hex'),hash=(await derivePassword(password,salt)).toString('hex'),now=Math.max(Date.now(),Number(request.issued??0)+1);
  db.exec('BEGIN IMMEDIATE');
  try{
    const claim=replace
      ?db.prepare("UPDATE account_recovery_requests SET issued=? WHERE id=? AND status='issued' AND issued=? AND user_id=?").run(now,input.id,input.issuedAt,String(user.id))
      :db.prepare("UPDATE account_recovery_requests SET status='issued',user_id=?,issued=? WHERE id=? AND status='pending'").run(String(user.id),now,input.id);
    if(claim.changes!==1)fail('Yêu cầu vừa được xử lý ở nơi khác. Hãy tải lại danh sách.',409);
    db.prepare('UPDATE users SET salt=?,hash=? WHERE id=?').run(salt,hash,String(user.id));
    db.prepare('DELETE FROM sessions WHERE user_id=?').run(String(user.id));
    db.prepare('DELETE FROM password_resets WHERE user_id=?').run(String(user.id));
    db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e;}
  return {username:user.username,name:user.name,password,issued:now};
}
export function finishRecoveryRequest(db:DatabaseSync,input:any){
  if(!hex(input?.id))fail('Mã yêu cầu chưa hợp lệ.');
  if(db.prepare("UPDATE account_recovery_requests SET status='done',handled=COALESCE(handled,?) WHERE id=? AND status IN ('pending','issued','done')").run(Date.now(),input.id).changes!==1)fail('Không tìm thấy yêu cầu.',404);
  return {ok:true};
}
