import { play, type SoundName } from '../audio/sounds';
import { haptic, type HapticKind } from '../audio/haptics';

export type ResultCue = { at: number; sound?: SoundName; volume?: number; rate?: number; haptic?: HapticKind };

/** Màn kết quả: âm/rung bám theo lịch hiệu ứng, phát sau tiếng thắng/thua; trả hàm huỷ khi rời màn. Công tắc tiếng/cờ fx do play() và người gọi xử lý. */
export function scheduleResultCues(cues: ResultCue[]) {
  const timers = cues.map(c => setTimeout(() => {
    if (c.sound) play(c.sound, { volume: c.volume, rate: c.rate, priority: 1 });
    if (c.haptic) haptic(c.haptic);
  }, c.at));
  return () => timers.forEach(clearTimeout);
}
