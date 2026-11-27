import { randomBytes, createHash, scrypt } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export const resetOrigin=()=>process.env.APP_ENV==='staging'?'https://nham-practice-web-staging.up.railway.app':'https://nham-nhanh.vercel.app';
export const RESET_TTL = 30 * 60 * 1000;
const invalid = () => Object.assign(new Error('Link đã hết hạn, đã dùng hoặc không hợp lệ. Hãy yêu cầu link mới ở mục Quên mật khẩu.'), { status: 400 });
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export const derivePassword = (password: string, salt: string) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, value) => e ? reject(e) : resolve(value));
});
export function initPasswordReset(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS password_resets(
    user_id TEXT PRIMARY KEY REFERENCES users(id), token_hash TEXT UNIQUE NOT NULL,
    created INTEGER NOT NULL, expires INTEGER NOT NULL, used INTEGER);`);
}
/** Chỉ gọi sau khi đã kiểm tra quyền quản trị. Tạo link chưa đổi mật khẩu hoặc đăng xuất ai. */
export function createPasswordReset(db: DatabaseSync, input: unknown) {
  const b = input as { username?: unknown } | null;
  const username = typeof b?.username === 'string' ? b.username.trim().toLowerCase() : '';
  if (!/^[a-z0-9_]{3,24}$/.test(username)) throw new Error('Nhập đúng tên đăng nhập (3–24 chữ không dấu, số hoặc _).');
  const user = db.prepare('SELECT id,username,name FROM users WHERE username=?').get(username);
  if (!user) throw Object.assign(new Error('Không tìm thấy tên đăng nhập này. Hãy kiểm tra lại với người chơi.'), { status: 404 });
  const token = randomBytes(32).toString('hex'), now = Date.now(), expires = now + RESET_TTL;
  // Mỗi tài khoản chỉ có một link hiện hành; tạo lại tự vô hiệu link cũ.
  db.prepare(`INSERT INTO password_resets VALUES(?,?,?,?,NULL)
    ON CONFLICT(user_id) DO UPDATE SET token_hash=excluded.token_hash,created=excluded.created,expires=excluded.expires,used=NULL`)
    .run(user.id, digest(token), now, expires);
  return { username: user.username, name: user.name, expires, url: `${resetOrigin()}/#reset=${token}` };
}
function lookup(db: DatabaseSync, token: unknown) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw invalid();
  const row = db.prepare(`SELECT r.user_id,r.token_hash,r.expires,u.username FROM password_resets r
    JOIN users u ON u.id=r.user_id WHERE r.token_hash=? AND r.used IS NULL AND r.expires>?`).get(digest(token), Date.now());
  if (!row) throw invalid();
  return row;
}
export function passwordResetInfo(db: DatabaseSync, token: unknown) {
  const row = lookup(db, token);
  return { username: row.username, expires: row.expires };
}
export async function resetPassword(db: DatabaseSync, input: unknown) {
  const b = input as { token?: unknown; password?: unknown } | null;
  const row = lookup(db, b?.token);
  if (typeof b?.password !== 'string' || b.password.length < 8 || b.password.length > 128)
    throw new Error('Mật khẩu cần từ 8 đến 128 ký tự.');
  const salt = randomBytes(16).toString('hex'), hash = (await derivePassword(b.password, salt)).toString('hex');
  db.exec('BEGIN IMMEDIATE');
  try {
    // Kiểm tra lại sau tác vụ băm: hai yêu cầu cùng link chỉ có một yêu cầu thành công.
    const claimed = db.prepare('UPDATE password_resets SET used=? WHERE user_id=? AND token_hash=? AND used IS NULL AND expires>?')
      .run(Date.now(), row.user_id, row.token_hash, Date.now());
    if (claimed.changes !== 1) throw invalid();
    db.prepare('UPDATE users SET salt=?,hash=? WHERE id=?').run(salt, hash, row.user_id);
    db.prepare('DELETE FROM sessions WHERE user_id=?').run(row.user_id);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return { ok: true, username: row.username };
}
