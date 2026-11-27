import AsyncStorage from '@react-native-async-storage/async-storage';
import { retriesInRules, type RunResult } from './modes';
import { NEW_RATING, NQ_VERSION, RatingState, RatingView, firstAttempts, isProvisional, nqOf, updateRating } from './rating';

/**
 * NQ ước tính TRÊN MÁY cho khách (và các ván không lưu lên tài khoản). Cùng công thức với server nhưng tính từ
 * nhật ký của chính máy này, không được xác thực → không vào top %. Đăng nhập thì NQ do server tính.
 */
const KEY = `nq-local:${NQ_VERSION}`;

async function load(): Promise<RatingState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as RatingState;
      if (Number.isFinite(v.rho) && Number.isInteger(v.n) && v.n >= 0) return { rho: v.rho, n: v.n };
    }
  } catch {
    // bỏ qua: coi như người mới
  }
  return { ...NEW_RATING };
}

/** Cập nhật NQ ước tính sau một ván chơi một mình (Blitz, Sprint, Leo tháp). Trả về null nếu ván không có câu nào. */
export async function applyLocalRun(result: RunResult): Promise<RatingView | null> {
  const attempts = firstAttempts(result.log, retriesInRules(result.mode, result.rules));
  if (attempts.length === 0) return null;
  const before = await load();
  const after = updateRating(before, attempts);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(after));
  } catch {
    // bỏ qua: lỗi lưu không được làm hỏng màn hình kết quả
  }
  const nq = Math.round(nqOf(after.rho));
  return {
    nq,
    delta: before.n > 0 ? nq - Math.round(nqOf(before.rho)) : null,
    top: null,
    topKind: null,
    provisional: isProvisional(after.n),
    n: after.n,
    source: 'local',
  };
}

/** NQ ước tính hiện tại trên máy (chỉ đọc, không đổi gì). null nếu chưa có ván nào được tính. */
export async function loadLocalRatingView(): Promise<RatingView | null> {
  const st = await load();
  if (st.n === 0) return null;
  return {
    nq: Math.round(nqOf(st.rho)),
    delta: null,
    top: null,
    topKind: null,
    provisional: isProvisional(st.n),
    n: st.n,
    source: 'local',
  };
}
