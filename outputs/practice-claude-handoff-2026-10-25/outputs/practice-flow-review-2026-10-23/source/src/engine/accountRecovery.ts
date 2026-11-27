/** Thông tin người chơi tự khai để người làm game tra soát, không tự xác minh tài khoản. */
export function normalizeRecoveryRequest(input: {username?:unknown;phone?:unknown} | null) {
  const username=typeof input?.username==='string'?input.username.trim():'';
  if(!username||username.length>80||/[\r\n\x00-\x1f]/.test(username))throw new Error('Nhập tên đăng nhập bạn còn nhớ (tối đa 80 ký tự). Nếu không nhớ chính xác, bạn có thể nhập gần đúng.');
  const raw=typeof input?.phone==='string'?input.phone.trim():'';
  if(raw.length>40||!/^\+?[0-9() .-]+$/.test(raw)||!/^\d{7,15}$/.test(raw.replace(/\D/g,'')))throw new Error('Nhập số điện thoại bạn đang dùng, gồm 7–15 chữ số, để mình liên hệ gửi mật khẩu mới.');
  return {username,phone:(raw.startsWith('+')?'+':'')+raw.replace(/\D/g,'')};
}
