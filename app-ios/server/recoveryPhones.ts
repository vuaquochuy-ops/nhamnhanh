import type {DatabaseSync} from 'node:sqlite';
/** Approved L3: new optional numbers only. Never migrate legacy feedback contacts. */
export const hasRecoveryPhones=(db:DatabaseSync)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='recovery_phones'").get();
export function initRecoveryPhones(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS recovery_phones(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,phone TEXT NOT NULL,created INTEGER NOT NULL,updated INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS recovery_phones_phone ON recovery_phones(phone);`);
}
export function normalizeRecoveryPhone(input:unknown){
 if(input==null||input==='')return null;
 const fail=():never=>{throw Object.assign(new Error('Số điện thoại cần 9–15 chữ số. Bạn có thể sửa hoặc để trống.'),{status:400,code:'phone_invalid'});};
 if(typeof input!=='string')return fail();
 const raw=input.trim(),digits=raw.replace(/\D/g,'');if(!raw)return null;
 if(raw.length>40||!/^\+?[0-9() .-]+$/.test(raw)||!/^\d{9,15}$/.test(digits))return fail();
 return digits;
}
export const registrationRecoveryPhone=normalizeRecoveryPhone;
export function saveRegistrationPhone(db:DatabaseSync,user:string,phone:string|null){
 if(phone){const now=Date.now();db.prepare('INSERT INTO recovery_phones(user_id,phone,created,updated) VALUES(?,?,?,?)').run(user,phone,now,now);}
}
