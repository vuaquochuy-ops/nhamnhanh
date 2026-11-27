/** Phân phối kỷ lục của người khác cùng bậc/version, gửi kèm ticket trước ván. */
export interface SprintField {
  /** Score distributions use current rules and tier 0. Sprint remains unchanged. */
  mode?: 'blitz' | 'zen';
  version: string;
  tier: number;
  /** Số người chơi khác có kỷ lục */
  total: number;
  /** Lúc server tính hoặc lấy snapshot đóng gói (ms) */
  at: number;
  /** Đủ danh sách kỷ lục đã sắp xếp khi ít người */
  exact?: number[];
  /** Hoặc FIELD_STEPS+1 mốc phân vị khi đông người */
  q?: number[];
}
export const FIELD_EXACT_LIMIT = 200;
export const FIELD_STEPS = 200;
/** Từ mốc này nói theo %, ít hơn thì đếm người */
export const FIELD_PERCENT_MIN = 20;

export type Position =
  | { kind: 'first'; tier: number }
  | { kind: 'fastest'; tier: number; total: number }
  | { kind: 'count'; tier: number; total: number; faster: number; slower: number }
  | { kind: 'percent'; tier: number; total: number; behindPct: number; abovePct: number };

/** Tỷ lệ người có kỷ lục nhanh hơn hẳn và chậm hơn hẳn thời gian này. Bằng thời gian không tính là hơn. */
function shares(field: SprintField, time: number): { faster: number; slower: number } {
  if (field.exact) {
    let faster = 0, slower = 0;
    for (const v of field.exact) { if (v < time) faster++; else if (v > time) slower++; }
    return { faster, slower };
  }
  const q = field.q ?? [];
  const steps = q.length - 1;
  if (steps < 1) return { faster: 0, slower: 0 };
  const fraction = (strict: (v: number) => boolean) => {
    let n = 0; while (n <= steps && strict(q[n])) n++;
    return Math.max(0, n - 0.5) / steps;
  };
  const fasterFrac = time <= q[0] ? 0 : time > q[steps] ? 1 : fraction(v => v < time);
  const slowerFrac = time >= q[steps] ? 0 : time < q[0] ? 1 : 1 - fraction(v => v <= time);
  return { faster: Math.round(fasterFrac * field.total), slower: Math.round(slowerFrac * field.total) };
}

export function positionFor(field: SprintField | null | undefined, tier: number, time: number, higher = !!field?.mode): Position {
  if (!field || field.total === 0) return { kind: 'first', tier };
  const counts = shares(field, time);
  const { faster, slower } = higher ? { faster: counts.slower, slower: counts.faster } : counts;
  const total = field.total;
  if (faster === 0) return { kind: 'fastest', tier, total };
  if (total < FIELD_PERCENT_MIN) return { kind: 'count', tier, total, faster, slower };
  // Không khen quá: “kém hơn” làm tròn lên, “hơn” làm tròn xuống; cả hai tối đa 99% (không ai “kém hơn 100%”).
  return { kind: 'percent', tier, total, behindPct: Math.min(99, Math.ceil(100 * faster / total)), abovePct: Math.min(99, Math.floor(100 * slower / total)) };
}

/** 0 = đầu “Never Give Up nhất”, 1 = đầu “nhanh nhất” */
export function positionMarker(p: Position): number {
  if (p.kind === 'first' || p.kind === 'fastest') return 1;
  if (p.kind === 'count') return 1 - p.faster / p.total;
  return 1 - p.behindPct / 100;
}

/** Câu vị trí. Trả về chuỗi tiếng Việt cố định để lớp dịch bắt mẫu. */
export function positionLine(p: Position): string {
  switch (p.kind) {
    case 'first': return `Bạn là người đầu tiên tới Bậc ${p.tier}.`;
    case 'fastest': return `Chưa ai ở Bậc ${p.tier} nhanh hơn bạn.`;
    case 'count': return p.faster * 2 > p.total
      ? `${p.faster}/${p.total} người chơi Bậc ${p.tier} nhanh hơn bạn.`
      : `Bạn hơn ${p.slower}/${p.total} người chơi Bậc ${p.tier}.`;
    case 'percent': return p.behindPct > 50
      ? `Bạn kém hơn ${p.behindPct}% người chơi Bậc ${p.tier}.`
      : `Bạn hơn ${p.abovePct}% người chơi Bậc ${p.tier}.`;
  }
}

/** Score modes share the same strict comparisons and rounding as Sprint. */
export function scorePositionLine(p: Position, mode: 'blitz' | 'zen'): string {
  const name = mode === 'blitz' ? 'Cháy Não' : 'Leo Tháp';
  switch (p.kind) {
    case 'first': return `Bạn là người đầu tiên ở ${name}.`;
    case 'fastest': return `Chưa ai ở ${name} hơn bạn.`;
    case 'count': return p.faster * 2 > p.total
      ? `${p.faster}/${p.total} người chơi ${name} hơn bạn.`
      : `Bạn hơn ${p.slower}/${p.total} người chơi ${name}.`;
    case 'percent': return p.behindPct > 50
      ? `Bạn kém hơn ${p.behindPct}% người chơi ${name}.`
      : `Bạn hơn ${p.abovePct}% người chơi ${name}.`;
  }
}
