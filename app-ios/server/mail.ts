import type {DatabaseSync} from 'node:sqlite';
import {AccountMailService,safeMailState} from './accountMailService';
let store:DatabaseSync|null=null;
const service=new AccountMailService({fetch:(...args)=>fetch(...args),now:()=>Date.now(),sleep:ms=>new Promise(r=>setTimeout(r,ms)),warn:event=>console.warn(JSON.stringify(event)),save:state=>{if(store)store.prepare('UPDATE account_mail_health SET state=? WHERE id=1').run(JSON.stringify(state));}});
/** Only aggregate operational state survives restarts; no email/token outbox. */
export function initAccountMail(db:DatabaseSync){
 db.exec('CREATE TABLE IF NOT EXISTS account_mail_health(id INTEGER PRIMARY KEY CHECK(id=1),state TEXT NOT NULL)');
 db.prepare('INSERT OR IGNORE INTO account_mail_health VALUES(1,?)').run(JSON.stringify(service.state));store=db;
 try{service.state=safeMailState(JSON.parse(String(db.prepare('SELECT state FROM account_mail_health WHERE id=1').get()!.state)));}catch{service.state=safeMailState(null);}
}
/** Presence of configuration is distinct from provider acceptance and inbox delivery. */
export const mailReady=()=>!!(process.env.RESEND_API_KEY&&process.env.ACCOUNT_MAIL_FROM);
export const mailGloballyUnavailable=()=>!mailReady()||service.blocked();
export const accountMailStatus=()=>({configured:mailReady(),unavailable:mailGloballyUnavailable(),pending:service.pending,...service.state});
export async function sendAccountMail(to:string,subject:string,text:string,key:string,current?:()=>boolean){
 if(!mailReady())throw Object.assign(new Error('Gửi email chưa sẵn sàng. Bạn vẫn có thể chơi và đăng nhập bằng tên đăng nhập.'),{status:503,code:'mail_unavailable'});
 const endpoint=process.env.NODE_ENV!=='production'&&process.env.ACCOUNT_MAIL_TEST_URL?process.env.ACCOUNT_MAIL_TEST_URL:'https://api.resend.com/emails';
 return service.send({to,subject,text,key,current,endpoint,from:process.env.ACCOUNT_MAIL_FROM!,apiKey:process.env.RESEND_API_KEY!});
}
