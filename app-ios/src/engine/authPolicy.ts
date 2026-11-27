/** Auth UI rules mirror accounts.ts. Values remain untouched while composing text. */
export type AuthRule = 'required'|'spaces'|'diacritics'|'characters'|'min_length'|'max_length'|'email_at'|'email_domain'|'phone_format';
export interface AuthIssue {rule:AuthRule;message:string}
export const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function emailIssue(raw:string):AuthIssue|null {
 const value=raw.trim();
 if(!value)return {rule:'required',message:'Nhập email bạn đang dùng.'};
 if(value.length>254)return {rule:'max_length',message:'Email dài tối đa 254 ký tự.'};
 if(!value.includes('@'))return {rule:'email_at',message:'Email cần có @, ví dụ: ban@gmail.com'};
 if(!emailPattern.test(value))return {rule:'email_domain',message:'Email thiếu tên miền, ví dụ: ban@gmail.com'};
 return null;
}
export function identifierIssue(raw:string):AuthIssue|null {
 const value=raw.trim();
 if(!value)return {rule:'required',message:'Nhập email hoặc tên đăng nhập của bạn.'};
 if(value.includes('@'))return emailIssue(value);
 if(/\s/.test(value))return {rule:'spaces',message:'Tên đăng nhập không có khoảng trắng. Ví dụ huy_123, hoặc nhập email.'};
 if(/[^\x00-\x7F]/.test(value))return {rule:'diacritics',message:'Tên đăng nhập không có dấu. Ví dụ huy_123, hoặc nhập email.'};
 if(!/^[a-z0-9_]+$/i.test(value))return {rule:'characters',message:'Tên đăng nhập chỉ gồm chữ, số và dấu _. Hoặc nhập email.'};
 if(value.length<3)return {rule:'min_length',message:'Tên đăng nhập dài ít nhất 3 ký tự.'};
 if(value.length>24)return {rule:'max_length',message:'Tên đăng nhập dài tối đa 24 ký tự.'};
 return null;
}
export function passwordIssue(value:string):AuthIssue|null {
 if(value.length<8)return {rule:'min_length',message:`Còn thiếu ${8-value.length} ký tự.`};
 if(value.length>128)return {rule:'max_length',message:'Mật khẩu dài tối đa 128 ký tự.'};
 return null;
}
export function nameIssue(value:string):AuthIssue|null {
 if(!value.trim())return {rule:'required',message:'Nhập tên hiển thị của bạn.'};
 return value.trim().length>16?{rule:'max_length',message:'Tên hiển thị cần 1–16 ký tự.'}:null;
}
export function recoveryPhoneIssue(value:string):AuthIssue|null {
 if(!value.trim())return null;
 return value.length>40||!/^\+?[0-9() .-]+$/.test(value.trim())||!/^\d{9,15}$/.test(value.replace(/\D/g,''))?{rule:'phone_format',message:'Số điện thoại cần 9–15 chữ số, ví dụ: 0912 345 678. Có thể để trống.'}:null;
}
export function maskedEmail(raw:string){const [local,domain]=raw.trim().split('@');return domain?`${local.slice(0,1)}•••@${domain}`:'';}
export interface RememberedLogin {username:string;at:number}
export function parseRememberedLogin(raw:string|null,now=Date.now()):RememberedLogin|null {
 try{if(!raw||raw.length>256)return null;const x=JSON.parse(raw);return x&&typeof x.username==='string'&&/^[a-z0-9_]{3,24}$/.test(x.username)&&Number.isFinite(x.at)&&x.at>0&&x.at<=now+60000?{username:x.username,at:x.at}:null;}catch{return null;}
}
export const initialAuthForm=(remembered:RememberedLogin|null)=>({register:!remembered,username:remembered?.username??''});
export const accountPromptEligible=(x:{guest:boolean;newRecord:boolean;plays:number;shownToday:boolean;safariPending:boolean;solo:boolean})=>x.guest&&x.solo&&x.newRecord&&x.plays>=2&&!x.shownToday&&!x.safariPending;
