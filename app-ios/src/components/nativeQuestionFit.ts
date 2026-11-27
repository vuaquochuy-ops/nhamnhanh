import widths from './questionGlyphWidths.json';

export type QuestionFontPlatform = 'ios' | 'android';
export const QUESTION_SIZE_RATIOS = [1, .889, .790, .702, .624, .556] as const;
export const QUESTION_FIT_SLACK = 2;
const TRACKING_EM = -1 / 64;

export const questionSizeSteps = (maximum: number) => QUESTION_SIZE_RATIOS.map(r => Math.round(maximum * r));

/** Measured system heavy / tabular digits. NFC also handles decomposed Vietnamese.
 * The last character keeps its advance: conservative across native kern implementations.
 * Unknown glyphs reserve two em (including emoji fallback); never guess 0.6em. */
export function questionWidthEm(text: string, platform: QuestionFontPlatform): number {
  const table = widths[platform] as Record<string, number>;
  const chars = Array.from(text.normalize('NFC'));
  return chars.reduce((sum, char) => sum + (table[char] ?? widths.unknownEm), 0)
    + Math.max(0, chars.length - 1) * TRACKING_EM;
}

export function fitNativeQuestion(text: string, width: number, maximum: number, platform: QuestionFontPlatform, reserveEm = 0) {
  const em = questionWidthEm(text, platform) + reserveEm;
  const available = Math.max(0, width - QUESTION_FIT_SLACK);
  const steps = questionSizeSteps(maximum);
  // Android ném lỗi khi fontSize ≤ 0 (màn trắng khi khung chưa đo, bề rộng 0) — luôn ≥ 1.
  const font = steps.find(size => size * em <= available) ?? Math.max(1, Math.min(steps[5], available / Math.max(em, 1)));
  return {font, width: font * em, available, steps};
}

/** PencilAnswer's equation is 44% of the row; equals and its gap stay unchanged. */
export function fitPencilQuestion(text: string, boardWidth: number, platform: QuestionFontPlatform) {
  return fitNativeQuestion(text, Math.max(0, boardWidth - 48) * .44, 80, platform, .65 + .3);
}
