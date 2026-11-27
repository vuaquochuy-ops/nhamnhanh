import { WebSocket } from 'ws';

/** Chỉ thao tác trả lời/phòng được gửi qua socket, không có ảnh hay nhật ký lớn. */
export const MAX_SOCKET_PAYLOAD = 32 * 1024;
const MAX_BUFFERED = 2 * 1024 * 1024;
export function safeSend(ws: WebSocket, value: unknown) {
  if (ws.readyState !== WebSocket.OPEN) return;
  if (ws.bufferedAmount > MAX_BUFFERED) { ws.close(1013, 'Kết nối đang quá chậm'); return; }
  try { ws.send(JSON.stringify(value), error => { if (error) ws.terminate(); }); }
  catch { ws.terminate(); }
}
/** Ngân sách rộng cho bấm nhanh; một kết nối lỗi không được làm dừng server. */
export function protectSocket(ws: WebSocket) {
  let tokens = 240, at = Date.now();
  ws.on('error', () => { ws.terminate(); });
  return () => {
    const now = Date.now();
    tokens = Math.min(240, tokens + Math.max(0, now - at) * 0.12); at = now;
    if (tokens < 1) { ws.close(1008, 'Quá nhiều thao tác'); return false; }
    tokens--; return true;
  };
}
