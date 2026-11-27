const listeners=new Set<(owners:string[])=>void>();
export function onIdentityDeleted(listener:(owners:string[])=>void){listeners.add(listener);return()=>listeners.delete(listener);}
export function identityDeleted(owners:string[]){for(const listener of listeners)try{listener(owners);}catch{console.error('Chưa dọn xong một kết nối của tài khoản đã xóa.');}}
