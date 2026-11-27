import { haptic } from './haptics';
import type { AnswerOutcome } from '../engine/run';
import { comboFeel } from '../engine/feel';
import { play, playCorrect, isSoundOn } from './sounds';
import { duckMusic, setMusicIntensity } from './music';

/** Phản hồi ngay trong lần chấm, không đợi hoạt ảnh hoặc xác nhận mạng. */
export function answerFeedback(o: Pick<AnswerOutcome, 'ok' | 'combo' | 'prevCombo' | 'milestone'>) {
  if (!o.ok) { failureFeedback(o.prevCombo, 'wrong'); return; }
  const feel = comboFeel(o.combo);
  setMusicIntensity(feel.stage + feel.progress * 0.6);
  if (o.milestone) {
    if (isSoundOn()) duckMusic(feel.major ? 260 : 160);
    // Câu đạt mốc chỉ phát tiếng thưởng, tránh chồng với âm câu đúng.
    play('combo', { rate: 1 + feel.stage * 0.035, volume: feel.major ? 0.85 : 0.55, priority: 3 });
    haptic('success');
  } else {
    playCorrect(o.combo);
    haptic(feel.stage >= 3 ? 'heavy' : feel.stage >= 1 ? 'medium' : 'light');
  }
}
export function failureFeedback(previous: number, reason: 'wrong' | 'skip' | 'timeout',options:{deferImpact?:boolean}={}) {
  setMusicIntensity(0);
  if (isSoundOn()) duckMusic(previous >= 20 ? 320 : 240);
  if (reason === 'timeout') { if(!options.deferImpact)play('smash', { volume: 0.72, priority: 4 }); }
  else play(reason === 'skip' ? 'skip' : 'wrongClear', { volume: 1, priority: 4 });
  if (previous >= 5) play('comboBreak', { rate: previous >= 20 ? 0.9 : 1, volume: previous >= 20 ? 0.8 : 0.55, priority: 4 });
  if(!options.deferImpact)haptic(reason === 'timeout' ? 'smash' : 'error');
}
