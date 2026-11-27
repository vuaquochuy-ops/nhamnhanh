import type { DatabaseSync } from 'node:sqlite';

/** Liên hệ tự nguyện để xin feedback; tách khỏi dữ liệu công khai và tracking. */
export function initContacts(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS feedback_contacts(
    user_id TEXT PRIMARY KEY REFERENCES users(id), email TEXT, phone TEXT,
    purpose TEXT NOT NULL DEFAULT 'feedback', created INTEGER NOT NULL)`);
}
export function normalizeContacts(input: { email?: unknown; phone?: unknown }) {
  const optional = (value: unknown, label: string) => {
    if (value == null) return '';
    if (typeof value !== 'string') throw new Error(label + ' chưa đúng định dạng.');
    return value.trim();
  };
  const email = optional(input.email, 'Email');
  const phone = optional(input.phone, 'Số điện thoại');
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
    throw new Error('Email chưa đúng định dạng. Bạn có thể sửa hoặc để trống nhé.');
  if (phone && (phone.length > 40 || !/^\+?[0-9() .-]+$/.test(phone) || !/^[0-9]{7,15}$/.test(phone.replace(/\D/g, ''))))
    throw new Error('Số điện thoại cần 7–15 chữ số. Bạn có thể sửa hoặc để trống nhé.');
  return { email: email || null, phone: phone ? (phone.startsWith('+') ? '+' : '') + phone.replace(/\D/g, '') : null };
}
export function ownContacts(db: DatabaseSync, user: string) {
  return db.prepare('SELECT email,phone FROM feedback_contacts WHERE user_id=?').get(user) ?? null;
}
export function feedbackContacts(db: DatabaseSync) {
  return db.prepare(`SELECT u.id,u.username,u.name,c.email,c.phone,c.created
    FROM feedback_contacts c JOIN users u ON u.id=c.user_id ORDER BY c.created DESC`).all();
}

/** Authenticated email-only consent, independent from optional recovery phones. */
export function saveFeedbackEmailConsent(db:DatabaseSync,user:string,enabled:unknown){
 if(typeof enabled!=='boolean')throw new Error('Lựa chọn xin góp ý chưa hợp lệ.');
 const email=enabled?db.prepare('SELECT email FROM recovery_emails WHERE user_id=?').get(user)?.email:null;
 if(enabled&&!email)throw new Error('Thêm email khôi phục trước khi đồng ý nhận lời mời góp ý.');
 db.prepare(`INSERT INTO feedback_contacts(user_id,email,phone,purpose,created) VALUES(?,?,NULL,'feedback',?)
   ON CONFLICT(user_id) DO UPDATE SET email=excluded.email`).run(user,email??null,Date.now());
 db.prepare('DELETE FROM feedback_contacts WHERE user_id=? AND email IS NULL AND phone IS NULL').run(user);
 return {ok:true,enabled};
}
