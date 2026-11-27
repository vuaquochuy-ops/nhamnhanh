export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'del' | 'clear';

/**
 * Xử lý một phím bấm trên ô nhập. Trả về chuỗi đã gõ đủ độ dài (cần chấm) hoặc null.
 * Dùng chung cho chơi đơn và 1v1.
 */
export function applyKey(input: string, key: Key, answerLength: number): { input: string; submit: string | null } {
  if (key === 'del') return { input: input.slice(0, -1), submit: null };
  if (key === 'clear') return { input: '', submit: null };
  const next = input + key;
  return next.length >= answerLength ? { input: '', submit: next } : { input: next, submit: null };
}

