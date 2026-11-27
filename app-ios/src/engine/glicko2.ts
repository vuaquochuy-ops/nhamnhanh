/** Glicko-2, one rating period per completed match. Rating units use 400 / ln(10). */
export interface Glicko {
    rating: number;
    rd: number;
    volatility: number;
}
export const GLICKO = { tau: 0.5, initialVolatility: 0.06, minRD: 60, maxRD: 350, scale: 173.7178 };
export const INITIAL_GLICKO: Glicko = { rating: 1500, rd: 350, volatility: 0.06 };
export function restedRating(p: Glicko, days: number): Glicko {
    // Daily variance calibrated to RD 60 -> 66/83/116 after 7/30/90 days.
    return { ...p, rd: Math.min(350, Math.sqrt(p.rd * p.rd + 110 * Math.max(0, days))) };
}
export function expectedScore(p: Glicko, op: Glicko) { const g = 1 / Math.sqrt(1 + 3 * (op.rd / GLICKO.scale) ** 2 / Math.PI ** 2); return 1 / (1 + Math.exp(-g * (p.rating - op.rating) / GLICKO.scale)); }
export function updateGlicko(p: Glicko, op: Glicko, score: 0 | 0.5 | 1): Glicko {
    const { scale, tau } = GLICKO, phi = p.rd / scale, g = 1 / Math.sqrt(1 + 3 * (op.rd / scale) ** 2 / Math.PI ** 2), E = expectedScore(p, op);
    const v = 1 / (g * g * E * (1 - E)), delta = v * g * (score - E), a = Math.log(p.volatility ** 2);
    const f = (x: number) => { const ex = Math.exp(x), q = phi * phi + v + ex; return ex * (delta * delta - phi * phi - v - ex) / (2 * q * q) - (x - a) / (tau * tau); };
    let A = a, B: number;
    if (delta * delta > phi * phi + v)
        B = Math.log(delta * delta - phi * phi - v);
    else {
        let k = 1;
        while (f(a - k * tau) < 0 && k < 1000)
            k++;
        B = a - k * tau;
    }
    let fA = f(A), fB = f(B);
    for (let i = 0; i < 100 && Math.abs(B - A) > 0.000001; i++) {
        const C = A + (A - B) * fA / (fB - fA), fC = f(C);
        if (fC * fB <= 0) {
            A = B;
            fA = fB;
        }
        else
            fA /= 2;
        B = C;
        fB = fC;
    }
    const volatility = Math.exp(A / 2), star = Math.sqrt(phi * phi + volatility * volatility), rawRD = scale / Math.sqrt(1 / (star * star) + 1 / v);
    // The approved examples apply the RD floor before calculating K.
    const rd = Math.max(60, Math.min(350, rawRD)), raw = rd * rd / scale * g * (score - E);
    const change = score === 0.5 ? Math.round(raw) : score === 1 ? Math.max(1, Math.round(raw)) : Math.min(-1, Math.round(raw));
    return { rating: p.rating + change, rd, volatility };
}
