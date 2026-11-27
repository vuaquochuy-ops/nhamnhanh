import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { mailReady, mailGloballyUnavailable, sendAccountMail } from './mail';
import { createPasswordReset, passwordResetInfo } from './passwordReset';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const fail = (message: string, status = 400): never => { throw Object.assign(new Error(message), { status }); };
export function recoveryEmail(input: unknown): string {
  if (typeof input !== 'string') return fail('Nhập email để giữ đường về với tài khoản nhé.');
  const email = input.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Email chưa đúng định dạng. Hãy kiểm tra lại nhé.');
  return email;
}
export function initRecovery(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS recovery_emails(
    user_id TEXT PRIMARY KEY REFERENCES users(id), email TEXT UNIQUE NOT NULL, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS recovery_prompts(user_id TEXT PRIMARY KEY REFERENCES users(id), shown INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS recovery_request_limits(key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);`);
  // Đổi tên cột của bản thử trước, không coi email mới nhập là đã xác minh.
  const columns = db.prepare('PRAGMA table_info(recovery_emails)').all();
  if (columns.some(c => c.name === 'verified')) db.exec('ALTER TABLE recovery_emails RENAME COLUMN verified TO created');
}
export function recoveryProfile(db: DatabaseSync, user: string) {
  const saved = db.prepare('SELECT email FROM recovery_emails WHERE user_id=?').get(user);
  return { email: saved?.email ?? null,
    promptDue: !saved && !db.prepare('SELECT 1 FROM recovery_prompts WHERE user_id=?').get(user), mailReady: mailReady() };
}

export function claimRecoveryPrompt(db: DatabaseSync, user: string) {
  if (db.prepare('SELECT 1 FROM recovery_emails WHERE user_id=?').get(user)) return { show: false };
  return { show: db.prepare('INSERT OR IGNORE INTO recovery_prompts VALUES(?,?)').run(user, Date.now()).changes === 1 };
}
export function checkNewEmail(db: DatabaseSync, email: string) {
  if (db.prepare('SELECT 1 FROM recovery_emails WHERE email=?').get(email))
    {throw Object.assign(new Error('Email này đang gắn với một tài khoản. Hãy đăng nhập hoặc chọn Quên mật khẩu.'),{status:400,code:'email_taken'});}
}
export function rememberRegistrationEmail(db: DatabaseSync, user: string, email: string) {
  db.prepare('INSERT INTO recovery_emails VALUES(?,?,?)').run(user, email, Date.now());
}
export function saveRecoveryEmail(db: DatabaseSync, user: string, input: unknown) {
  const email = recoveryEmail(input);
  const existing = db.prepare('SELECT user_id FROM recovery_emails WHERE email=?').get(email);
  if (existing && existing.user_id !== user) fail('Email này đã gắn với tài khoản khác. Hãy dùng email khác hoặc lấy lại tài khoản cũ.');
  if (existing?.user_id === user) return { ok: true };
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`INSERT INTO recovery_emails VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,created=excluded.created`)
      .run(user, email, Date.now());
    // Đổi email phải vô hiệu link đặt mật khẩu đã gửi tới địa chỉ cũ.
    db.prepare('DELETE FROM password_resets WHERE user_id=?').run(user);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return { ok: true };
}
export function requestPasswordEmail(db: DatabaseSync, input: unknown,observe?: (status:'provider_accepted'|'failed'|'unavailable')=>void, language:'vi'|'en'='vi') {
  const b = input as { email?: unknown } | null;
  const email = recoveryEmail(b?.email);
  if (mailGloballyUnavailable()) {observe?.('unavailable');throw Object.assign(new Error('Dịch vụ gửi email hiện chưa sẵn sàng. Bạn có thể thử lại sau hoặc mở mục “Chưa có hoặc không dùng được email?” bên dưới để gửi yêu cầu hỗ trợ thủ công.'),{status:503,code:'mail_unavailable'});}
  const key = hash(email), now = Date.now();
  db.prepare('DELETE FROM recovery_request_limits WHERE until<?').run(now);
  const count = db.prepare(`INSERT INTO recovery_request_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count`).get(key, now + 15 * 60000);
  // Cùng một phản hồi cho email có tài khoản, không có tài khoản và đã đạt giới hạn.
  if (Number(count?.count) <= 3) {
    const user = db.prepare('SELECT u.username FROM users u JOIN recovery_emails e ON e.user_id=u.id WHERE e.email=?').get(email);
    if (user) {
      const reset = createPasswordReset(db, { username: user.username });
      // Không đợi nhà cung cấp: thời gian phản hồi không tiết lộ email có tài khoản hay không.
      void sendAccountMail(email, language==='en'?'Recover your Nhẩm Nhanh account':'Lấy lại tài khoản Nhẩm Nhanh',
        language==='en'?`Your username: ${reset.username}\n\nSet a new password here:\n${reset.url}\n\nThis single-use link expires in 30 minutes. Your records and NQ are safe.\nIgnore this email if you did not request it.`:`Tên đăng nhập của bạn: ${reset.username}\n\nĐặt mật khẩu mới tại:\n${reset.url}\n\nLink dùng một lần, có hạn 30 phút. Kỷ lục và NQ vẫn giữ nguyên.\nNếu không yêu cầu, hãy bỏ qua thư này.`, 'reset-' + hash(reset.url),()=>{try{passwordResetInfo(db,new URL(reset.url).hash.slice(7));return true;}catch{return false;}})
        .then(sent=>{if(sent)observe?.('provider_accepted');})
        .catch(() => { observe?.('failed');console.warn('Chưa gửi được thư khôi phục tài khoản.'); });
    }
  }
  return { ok: true, message: 'Nếu email đã được lưu cho tài khoản, bạn sẽ nhận được link đặt mật khẩu mới. Kiểm tra cả thư rác nhé.' };
}
