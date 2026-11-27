import {safePublicName} from './publicName';
/**
 * Link thách đấu: nén chế độ, bộ đề (seed), tên người thách, kết quả và bóng ma vào đường link.
 * Người nhận dùng cùng seed và quy tắc; đề rẽ nhánh theo kết quả từng người, đua với bóng ma của người thách —
 * không cần server hay tài khoản.
 */
import type { Ghost } from './ghost';
import type { ModeId, RunResult } from './modes';
import { recordValue } from './modes';

export interface Challenge {
  mode: ModeId;
  seed: number;
  name: string;
  /** Kết quả của người thách: ms (Sprint) hoặc điểm (Blitz) */
  value: number;
  titleIndex: number | null;
  ghost: Ghost;
}

interface Wire {
  /** 20 = tháp theo hợp đồng tầng; 18 = Sprint không lặp câu; 19 = Blitz không lặp câu.
   * Không nhận link theo luật cũ vì bộ đề và thành tích không còn so sánh được. */
  v: 20 | 18 | 19;
  m: 's' | 'b' | 'z';
  s: number;
  n: string;
  r: number;
  ti: number;
  /** thời điểm các câu đúng, đơn vị 10ms, lưu dạng chênh lệch */
  g: number[];
  /** điểm, lưu dạng chênh lệch (Blitz) */
  p?: number[];
}

const SITE_URL_FALLBACK = 'https://nham-nhanh.vercel.app';

/** Đang chạy trong trình duyệt (bản web)? Không dùng thư viện react-native để file này chạy được cả trên server. */
const isWeb = () => typeof document !== 'undefined' && typeof window !== 'undefined' && !!window.location;

export function siteUrl(): string {
  const env = process.env.EXPO_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, '');
  if (isWeb()) return window.location.origin;
  return SITE_URL_FALLBACK;
}

function deltas(xs: number[]): number[] {
  return xs.map((x, i) => x - (i === 0 ? 0 : xs[i - 1]));
}
function undeltas(ds: number[]): number[] {
  const out: number[] = [];
  let acc = 0;
  for (const d of ds) {
    acc += d;
    out.push(acc);
  }
  return out;
}

export function makeChallenge(r: RunResult, name: string, titleIndex: number | null): Challenge {
  const correct = r.log.filter((e) => e.correct);
  return {
    mode: r.mode,
    seed: r.seed,
    name: safePublicName(name),
    value: recordValue(r),
    titleIndex,
    ghost: {
      mode: r.mode,
      label: safePublicName(name),
      times: correct.map((e) => e.t),
      scores: r.mode !== 'sprint' ? correct.map((e) => e.score ?? 0) : undefined,
    },
  };
}

export function encodeChallenge(c: Challenge): string {
  const w: Wire = {
    v: c.mode === 'zen' ? 20 : c.mode === 'blitz' ? 19 : 18,
    m: c.mode === 'zen' ? 'z' : c.mode === 'blitz' ? 'b' : 's',
    s: c.seed,
    n: c.name,
    r: Math.round(c.value),
    ti: c.titleIndex ?? -1,
    g: deltas(c.ghost.times.map((t) => Math.round(t / 10))),
    p: c.ghost.scores ? deltas(c.ghost.scores) : undefined,
  };
  return toBase64Url(JSON.stringify(w));
}

export function decodeChallenge(code: string): Challenge | null {
  try {
    const w = JSON.parse(fromBase64Url(code)) as Wire;
    if (!((w.v === 18 && w.m === 's') || (w.v === 20 && w.m === 'z') || (w.v === 19 && w.m === 'b'))) return null;
    if (!Number.isInteger(w.s) || !Array.isArray(w.g) || w.g.length > 2000) return null;
    const mode: ModeId = w.m === 'z' ? 'zen' : w.m === 'b' ? 'blitz' : 'sprint';
    const name = safePublicName(w.n);
    return {
      mode,
      seed: w.s,
      name,
      value: Number(w.r) || 0,
      titleIndex: typeof w.ti === 'number' && w.ti >= 0 ? w.ti : null,
      ghost: {
        mode,
        label: name,
        times: undeltas(w.g.map(Number)).map((t) => t * 10),
        scores: w.p ? undeltas(w.p.map(Number)) : undefined,
      },
    };
  } catch {
    return null;
  }
}

export function challengeUrl(c: Challenge): string {
  return `${siteUrl()}/?c=${encodeChallenge(c)}`;
}

/** Đọc lời thách đấu từ đường link lúc mở trang (chỉ trên web) rồi xoá khỏi thanh địa chỉ */
export function readChallengeFromLocation(): Challenge | null {
  if (!isWeb()) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('c');
    if (!code) return null;
    params.delete('c');
    const remaining = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (remaining ? '?' + remaining : '') + window.location.hash);
    return decodeChallenge(code);
  } catch {
    return null;
  }
}

// ---------- base64url cho chuỗi UTF-8 (tên có dấu tiếng Việt) ----------
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function utf8Encode(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    let c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else {
      out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    c = 0;
  }
  return out;
}

function utf8Decode(bytes: number[]): string {
  let s = '';
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i];
    let c: number;
    if (b < 0x80) {
      c = b;
      i += 1;
    } else if (b < 0xe0) {
      c = ((b & 31) << 6) | (bytes[i + 1] & 63);
      i += 2;
    } else if (b < 0xf0) {
      c = ((b & 15) << 12) | ((bytes[i + 1] & 63) << 6) | (bytes[i + 2] & 63);
      i += 3;
    } else {
      c = ((b & 7) << 18) | ((bytes[i + 1] & 63) << 12) | ((bytes[i + 2] & 63) << 6) | (bytes[i + 3] & 63);
      i += 4;
    }
    s += String.fromCodePoint(c);
  }
  return s;
}

function toBase64Url(s: string): string {
  const b = utf8Encode(s);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += ALPHA[(n >> 18) & 63] + ALPHA[(n >> 12) & 63];
    if (i + 1 < b.length) out += ALPHA[(n >> 6) & 63];
    if (i + 2 < b.length) out += ALPHA[n & 63];
  }
  return out;
}

function fromBase64Url(s: string): string {
  const bytes: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of s) {
    const v = ALPHA.indexOf(ch);
    if (v < 0) throw new Error('bad char');
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buf >> bits) & 0xff);
    }
  }
  return utf8Decode(bytes);
}
