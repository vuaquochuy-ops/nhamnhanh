/** Thông tin người chơi tự khai để người làm game tra soát, không tự xác minh tài khoản. */
export function normalizeRecoveryRequest(input: {username?:unknown;phone?:unknown;note?:unknown} | null) {
  const rawUsername=typeof input?.username==='string'?input.username:'';
  const username=rawUsername.trim();
  if(username.length>80||/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(rawUsername))throw new Error('Nhập tên đăng nhập bạn còn nhớ (tối đa 80 ký tự). Nếu không nhớ chính xác, bạn có thể nhập gần đúng.');
  const raw=typeof input?.phone==='string'?input.phone.trim():'';
  if(raw.length>40||!/^\+?[0-9() .-]+$/.test(raw)||!/^\d{7,15}$/.test(raw.replace(/\D/g,'')))throw new Error('Nhập số điện thoại bạn đang dùng, gồm 7–15 chữ số, để mình liên hệ gửi mật khẩu mới.');
  const rawNote=typeof input?.note==='string'?input.note:'';
  const note=rawNote.trim();
  if(note.length>200||/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(rawNote))throw new Error('Gợi ý dài tối đa 200 ký tự, không có ký tự điều khiển.');
  return {username,note,phone:(raw.startsWith('+')?'+':'')+raw.replace(/\D/g,'')};
}
