import type {Profile} from './api';

/** Chỉ phân loại bằng kết quả request; lỗi transport không chứng minh thiết bị mất Internet. */
export function sessionFailure(error:unknown):string {
  const e=error as {code?:string;status?:number}|null;
  if(e?.code==='API_TIMEOUT')return 'Chưa cập nhật được dữ liệu sau 8 giây. Game sẽ tự thử lại.';
  if(typeof e?.status==='number')return `Chưa kiểm tra được tài khoản (HTTP ${e.status}). Game sẽ tự thử lại.`;
  if(e?.code==='API_RESPONSE')return 'Máy chủ trả về dữ liệu tài khoản chưa hợp lệ. Game sẽ tự thử lại.';
  return 'Chưa liên lạc được với máy chủ. Game sẽ tự thử lại.';
}
export function validProfile(value:unknown):value is Profile {
  if(!value||typeof value!=='object')return false;
  const p=value as Profile;
  return Array.isArray(p.records)&&(p.user===null||!!p.user&&typeof p.user.id==='string'&&typeof p.user.name==='string'&&typeof p.user.username==='string');
}
