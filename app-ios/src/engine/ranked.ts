import {poolForTier} from './rankedPools';
export function rankedMatchPool(a:{rating:number;tier:number|null},b?:{rating:number;tier:number|null}){const weak=b&&b.rating<a.rating?b:a;return poolForTier(weak.tier??rankedTier(weak.rating));}
import type { Glicko } from './glicko2';
import { nqToRating } from './rankedScale';
export const RANKED_RULESET = 'vs6-pool';
export const LEGACY_RANKED_RULESET = 'vs6-tier';
export const DEMOTION_BUFFER = 15;
/** NQ của ngưỡng mỗi bậc (giữ đúng người ở bậc nào như thiết kế 15/11, khi điểm còn = 1500 + 10 × (NQ − 100)).
 * Ngưỡng điểm tính lại từ bảng NQ → điểm, làm tròn 5. */
const TIER_NQ = [70, 75, 80, 85, 92, 97, 102, 106.5, 111, 115, 119, 124, 129, 135, 141, 147, 155];
const tierMin = (nq: number) => 5 * Math.round(nqToRating(nq) / 5);
export const RANKED_TIERS = [
    ...[0, ...TIER_NQ.slice(0, 11).map(tierMin)].map((min, i) => ({ name: `Lớp ${i + 1}`, label: String(i + 1), min, group: i < 5 ? 0 : i < 9 ? 1 : 2, stars: i < 5 ? i + 1 : i < 9 ? i - 4 : i - 8 })),
    ...[{ name: 'Cử nhân', label: 'CN', min: tierMin(TIER_NQ[11]), group: 3, stars: 1 }, { name: 'Thạc sĩ', label: 'ThS', min: tierMin(TIER_NQ[12]), group: 3, stars: 2 }, { name: 'Tiến sĩ', label: 'TS', min: tierMin(TIER_NQ[13]), group: 4, stars: 1 }, { name: 'Phó giáo sư', label: 'PGS', min: tierMin(TIER_NQ[14]), group: 4, stars: 2 }, { name: 'Giáo sư', label: 'GS', min: tierMin(TIER_NQ[15]), group: 4, stars: 3 }, { name: 'Thiên tài', label: 'THIÊN TÀI', min: tierMin(TIER_NQ[16]), group: 5, stars: 1 }]
];
export function rankedTier(rating: number, current?: number, top10 = false): number {
    let next = 0;
    for (let i = 1; i < RANKED_TIERS.length; i++)
        if (rating >= RANKED_TIERS[i].min && (i !== 17 || top10))
            next = i;
    if (current !== undefined && current > next && !(current === 17 && !top10) && rating >= RANKED_TIERS[current].min - DEMOTION_BUFFER)
        return current;
    return next;
}
export function rankedInitial(nq?: number, n = 0): Glicko & {
    placed: boolean;
} { const placed = Number.isFinite(nq) && n >= 60; return { rating: placed ? Math.round(nqToRating(nq!)) : 1500, rd: placed ? 250 : 350, volatility: 0.06, placed }; }
export function rankedDifficulty(rating: number) { const d = rating < 1460 ? 1.2 : rating < 1700 ? 1.5 : rating < 1900 ? 2 : 2.5; return { d, ladder: 1 + 99 * Math.log10(d / 1.2), name: rating < 1460 ? 'Tiểu học / THCS' : rating < 1700 ? 'THPT' : rating < 1900 ? 'Đại học' : 'Học hàm' }; }
export function queueRange(waitMs: number, rd: number) { return Math.min(350, 100 + Math.floor(Math.max(0, waitMs) / 5000) * 50) + (rd > 150 ? 100 : 0); }
export interface RankedProfile extends Glicko {
    owner?: never;
    tier: number | null;
    placed: boolean;
    placement: number;
    provisional: boolean;
    uncertain: boolean;
    matches: number;
    wins: number;
    losses: number;
    draws: number;
    streak: number;
    peak: number;
    peakTier?: number | null;
    formPeak?: number | null;
    recentResults?: ('win' | 'loss' | 'draw')[];
    /** Cùng thứ tự recentResults: true = trận xếp lớp (server từ 17/11, QA 39 #3). */
    recentPlacement?: boolean[];
    rank: number | null;
    guest: boolean;
    nextPoints: number;
    lockUntil?: number;
}
export interface RankedCard {
    id: string;
    name: string;
    rating: number;
    rd: number;
    tier: number | null;
    win: number;
    loss: number;
}
export interface RankedAnswer {
    n: number;
    text: string;
    answer: number;
    typed?: string;
    ms: number;
    d: number;
    level: number;
    skill: string;
    outcome: 'correct' | 'wrong' | 'skip';
    debt: number;
    lead: number;
    usualMs?: number;
    slow?: boolean;
}
export interface RankedResult {
    id: string;
    bot: boolean;
    rated: boolean;
    unratedReason?: string;
    cause: string;
    created: number;
    durationMs: number;
    names: [
        string,
        string
    ];
    scores: [
        number,
        number
    ];
    side: 0 | 1;
    won: boolean | null;
    before: RankedProfile;
    after: RankedProfile;
    delta: number;
    promoted: boolean;
    demoted: boolean;
    placedNow: boolean;
    stats: {
        correct: number;
        wrong: number;
        skipped: number;
        bestCombo: number;
        sent: number;
        meanMs: number;
    }[];
    answers: RankedAnswer[];
    /** Đối thủ trước trận (điểm, bậc) để hiện huy hiệu ở lịch sử/kết quả. */
    opp?: { rating: number; tier: number | null };
}
export interface RankedHistory {
    rows: RankedResult[];
    next: number | null;
}
export interface RankedBoard {
    rows: {
        id: string;
        name: string;
        rating: number;
        tier: number;
        rank: number;
        matches: number;
    }[];
    total: number;
    me: {
        rank: number;
        rating: number;
        estimated: boolean;
    } | null;
}
