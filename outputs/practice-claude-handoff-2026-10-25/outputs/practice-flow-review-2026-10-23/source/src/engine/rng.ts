/**
 * Bộ sinh số ngẫu nhiên có seed (mulberry32).
 * Cùng một seed => luôn ra cùng một dãy số.
 * Đây là nền tảng cho multiplayer (2 người cùng đề) và chống gian lận
 * (server có thể tái tạo lại đề từ seed để chấm lại).
 */
export type Rng = () => number;

export function createRng(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}
