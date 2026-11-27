import { randomInt } from 'node:crypto';
/** Sáu chữ số; hai khoảng riêng để không nhận nhầm loại phòng. */
export function newRoomCode(kind: 'versus' | 'group', exists: (code: string) => boolean) {
  const lower = kind === 'versus' ? 100000 : 500000, upper = kind === 'versus' ? 500000 : 1000000;
  for (let i = 0; i < 1000; i++) { const code = String(randomInt(lower, upper)); if (!exists(code)) return code; }
  throw new Error('Chưa tạo được mã phòng. Hãy thử lại.');
}
