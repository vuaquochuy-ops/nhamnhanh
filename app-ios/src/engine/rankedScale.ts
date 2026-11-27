import scale from './rankedScale.json';
/** NQ → điểm Đấu hạng khởi đầu. Đường cong (không còn 1 NQ = 10 điểm): chênh 100 điểm ≈ 64% thắng ở mọi mức NQ. */
export const RANKED_SCALE_VERSION = scale.version;
const curve = (nq: number) => scale.anchorRating + scale.slopeAtAnchor * (nq - scale.anchorNq) + scale.curvature * (nq - scale.anchorNq) ** 2;
const slope = (nq: number) => scale.slopeAtAnchor + 2 * scale.curvature * (nq - scale.anchorNq);
export function nqToRating(nq: number) {
    const x = Math.min(scale.maxNq, Math.max(scale.minNq, nq));
    if (x < scale.floorBelowNq) return curve(scale.floorBelowNq) - slope(scale.floorBelowNq) * (scale.floorBelowNq - x);
    if (x > scale.capAboveNq) return curve(scale.capAboveNq) + slope(scale.capAboveNq) * (x - scale.capAboveNq);
    return curve(x);
}
