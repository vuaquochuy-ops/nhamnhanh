/** Lịch sử chỉ thuộc một ván; không lưu qua thiết bị, tài khoản hay chế độ. */
export function questionKey(text: string): string {
  const m = /^(\d+) ([+×]) (\d+)$/.exec(text);
  return m ? [Number(m[1]), Number(m[3])].sort((a, b) => a - b).join(m[2]) : text;
}

export class QuestionPoolExhausted extends Error {
  readonly code = 'QUESTION_POOL_EXHAUSTED';
  constructor() { super('Bạn đã làm hết các câu ở mức hiện tại. Hãy chơi lại để bắt đầu ván mới.'); }
}

export const isQuestionPoolExhausted = (error: unknown): error is QuestionPoolExhausted =>
  error instanceof QuestionPoolExhausted || (typeof error === 'object' && error !== null && 'code' in error && error.code === 'QUESTION_POOL_EXHAUSTED');
