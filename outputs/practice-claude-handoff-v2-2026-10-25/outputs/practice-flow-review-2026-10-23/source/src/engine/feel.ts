/** Cảm giác phản hồi độc lập với độ khó, điểm và hệ số combo của luật chơi. */
export const FEEL_VERSION = 'feel-v2';
export const COMBO_STEPS = [5, 10, 15, 20, 30] as const;
export const COMBO_NAMES = ['', 'NÓNG TAY', 'BỐC LỬA', 'NÃO VÀO GUỒNG', 'KHÔNG THỂ CẢN', 'NÃO QUÁ TẢI'];
export function comboFeel(combo: number) {
  const n = Math.max(0, Math.floor(combo));
  const stage = COMBO_STEPS.filter(step => n >= step).length;
  const lower = stage ? COMBO_STEPS[stage - 1] : 0;
  const upper = COMBO_STEPS[stage] ?? lower + 10;
  const progress = Math.min(1, (n - lower) / (upper - lower));
  // Sau 30 giữ trần tải/âm lượng, nhưng mỗi câu vẫn đổi điểm nhấn trong chu kỳ nhạc.
  return { stage, name: COMBO_NAMES[stage], progress, accent: n % 5,
    power: Math.min(1, (stage + progress) / 5), milestone: n > 0 && n % 5 === 0,
    major: COMBO_STEPS.some(step => step === n), pulse: 1.10 + Math.min(stage, 5) * 0.025 + progress * 0.015 };
}
