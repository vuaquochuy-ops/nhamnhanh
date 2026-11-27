/**
 * Nhạc nền thích ứng: 4 lớp nhạc tự sáng tác (assets/music), cùng độ dài 16 giây, chạy khớp nhịp:
 *   A: bass + hợp âm      B: trống
 *   C: giai điệu rải      D: cao trào (hi-hat dồn, vỗ tay, giai điệu chính)
 *
 * Màn hình chính: chỉ lớp A, nhẹ nhàng.
 * Trong trận: A + B, và combo càng "nóng" thì càng bật thêm C, D.
 */
import { Platform } from 'react-native';
import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadWebBuffer, onAudioUnlocked, webAudio } from './sounds';
import { isOff } from '../debug';

/* eslint-disable @typescript-eslint/no-require-imports */
const LAYERS = [
  require('../../assets/music/music-a.wav'),
  require('../../assets/music/music-b.wav'),
  require('../../assets/music/music-c.wav'),
  require('../../assets/music/music-d.wav'),
];

export type MusicScene = 'off' | 'menu' | 'game';

/** Âm lượng từng lớp [A, B, C, D] theo cảnh và độ nóng */
const MIX: Record<string, number[]> = {
  off: [0, 0, 0, 0],
  menu: [0.45, 0, 0.12, 0],
  game0: [0.5, 0.55, 0, 0],
  game1: [0.5, 0.6, 0.45, 0],
  game2: [0.5, 0.65, 0.5, 0.8],
  game3: [0.55, 0.75, 0.55, 1],
};
const MASTER = 0.5;
const SETTING_KEY = 'settings:music';
const IS_WEB = Platform.OS === 'web';

let musicOn = true;
let scene: MusicScene = 'off';
let intensity = 0;
let duckUntil = 0, duckTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;
let starting = false;

// Web
let webGains: GainNode[] = [];
// App
let players: AudioPlayer[] = [];

function targetMix(): number[] {
  if (!musicOn) return MIX.off;
  if (scene === 'game') {
    const k = Math.min(5.6, Math.max(0, intensity));
    return [0.45, 0.5 + k * 0.035, Math.min(0.62, k * 0.16), Math.max(0, Math.min(0.95, (k - 1) * 0.24))];
  }
  return MIX[scene];
}

function applyMix() {
  const duck = Date.now() < duckUntil ? 0.3 : 1;
  const mix = targetMix().map(v => v * duck);
  if (IS_WEB) {
    const a = webAudio();
    if (!a) return;
    webGains.forEach((g, i) => g.gain.setTargetAtTime(mix[i] * MASTER, a.ctx.currentTime, duck < 1 ? 0.018 : 0.14));
    return;
  }
  players.forEach((p, i) => {
    p.volume = mix[i] * MASTER;
  });
}

async function startWeb() {
  const a = webAudio();
  if (!a || started || starting) return;
  starting = true;
  const bufs = await Promise.all(LAYERS.map((m, i) => loadWebBuffer(`music${i}`, m)));
  if (bufs.some((b) => !b)) {
    starting = false;
    return;
  }
  const at = a.ctx.currentTime + 0.1;
  webGains = bufs.map((buf) => {
    const g = a.ctx.createGain();
    g.gain.value = 0;
    g.connect(a.music);
    const src = a.ctx.createBufferSource();
    src.buffer = buf!;
    src.loop = true;
    src.connect(g);
    src.start(at); // cả 4 lớp bắt đầu đúng cùng một thời điểm → luôn khớp nhịp
    return g;
  });
  started = true;
  starting = false;
  applyMix();
}

function startApp() {
  if (started) return;
  players = LAYERS.map((m) => {
    const p = createAudioPlayer(m);
    p.loop = true;
    p.volume = 0;
    return p;
  });
  players.forEach((p) => p.play());
  started = true;
  applyMix();
}

/** Gọi một lần khi mở app */
export async function initMusic() {
  try {
    musicOn = (await AsyncStorage.getItem(SETTING_KEY)) !== 'off';
  } catch {
    musicOn = true;
  }
  if (isOff('music')) return; // chế độ chẩn đoán: không nạp nhạc
  if (IS_WEB) {
    // Trình duyệt chỉ cho phát nhạc sau lần chạm/bấm đầu tiên
    onAudioUnlocked(() => void startWeb());
  } else {
    startApp();
  }
}

export function setMusicScene(s: MusicScene) {
  scene = s;
  if (s !== 'game') intensity = 0;
  applyMix();
}

export function setMusicIntensity(level: number) {
  if (level === intensity) return;
  intensity = level;
  applyMix();
}

/** Cho tiếng sai/mốc combo có khoảng trống, không bắt người chơi đổi cài đặt. */
export function duckMusic(ms = 240) {
  duckUntil = Date.now() + ms;
  if (duckTimer) clearTimeout(duckTimer);
  applyMix();
  duckTimer = setTimeout(() => { duckTimer = null; duckUntil = 0; applyMix(); }, ms);
}
export function isMusicOn() {
  return musicOn;
}

export async function setMusicOn(on: boolean) {
  musicOn = on;
  applyMix();
  try {
    await AsyncStorage.setItem(SETTING_KEY, on ? 'on' : 'off');
  } catch {
    // bỏ qua
  }
}
