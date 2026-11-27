import {Platform} from 'react-native';
export type AudioLatencyProbe = {id: number; touchAt: number};
const enabled = Platform.OS === 'android' && process.env.EXPO_PUBLIC_AUDIO_LATENCY_LOG === '1';
let sequence = 0;
/** Chỉ log console khi chủ động bật; không lưu phím/đáp án/danh tính hay gửi mạng. */
export function beginAudioLatencyProbe(): AudioLatencyProbe | undefined {
  return enabled ? {id: ++sequence, touchAt: performance.now()} : undefined;
}
export function logAudioLatency(probe: AudioLatencyProbe | undefined, status: 'play-command' | 'superseded' | 'unavailable' | 'muted', seek = false) {
  if(!enabled || !probe) return;
  console.info('[android-audio-latency]', JSON.stringify({id: probe.id, status, seek,
    [status==='play-command'?'touchToPlayCommandMs':'elapsedMs']: Math.round((performance.now() - probe.touchAt) * 100) / 100}));
}
