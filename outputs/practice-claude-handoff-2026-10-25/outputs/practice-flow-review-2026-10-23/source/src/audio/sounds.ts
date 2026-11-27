import { Platform } from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Asset } from 'expo-asset';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { comboFeel } from '../engine/feel';
import { isOff } from '../debug';

/* eslint-disable @typescript-eslint/no-require-imports */
const SOURCES = {
  duelShot1:require('../../assets/sounds/duel-shot1.wav'),
  duelShot2:require('../../assets/sounds/duel-shot2.wav'),
  duelShot3:require('../../assets/sounds/duel-shot3.wav'),
  duelShot4:require('../../assets/sounds/duel-shot4.wav'),
  duelHit:require('../../assets/sounds/duel-hit.wav'),
  duelHeal:require('../../assets/sounds/duel-heal.wav'),
  duelWrong:require('../../assets/sounds/duel-wrong.wav'),
  duelDanger:require('../../assets/sounds/duel-danger.wav'),
  comboChime: require('../../assets/sounds/combo-chime.wav'),
  comboStage1: require('../../assets/sounds/combo-stage1.wav'),
  comboStage2: require('../../assets/sounds/combo-stage2.wav'),
  comboStage3: require('../../assets/sounds/combo-stage3.wav'),
  comboStage4: require('../../assets/sounds/combo-stage4.wav'),
  comboStage5: require('../../assets/sounds/combo-stage5.wav'),
  wrongClear: require('../../assets/sounds/wrong-clear.wav'),
  comboBreak: require('../../assets/sounds/combo-break.wav'),
  key: require('../../assets/sounds/key.wav'),
  correct0: require('../../assets/sounds/correct0.wav'),
  correct1: require('../../assets/sounds/correct1.wav'),
  correct2: require('../../assets/sounds/correct2.wav'),
  correct3: require('../../assets/sounds/correct3.wav'),
  correct4: require('../../assets/sounds/correct4.wav'),
  correct5: require('../../assets/sounds/correct5.wav'),
  correct6: require('../../assets/sounds/correct6.wav'),
  correct7: require('../../assets/sounds/correct7.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  combo: require('../../assets/sounds/combo.wav'),
  break: require('../../assets/sounds/break.wav'),
  count: require('../../assets/sounds/count.wav'),
  go: require('../../assets/sounds/go.wav'),
  attack: require('../../assets/sounds/attack.wav'),
  hit: require('../../assets/sounds/hit.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
  smash: require('../../assets/sounds/smash.wav'),
  skip: require('../../assets/sounds/skip.wav'),
  heat: require('../../assets/sounds/heat.wav'),
  stamp: require('../../assets/sounds/stamp.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  levelup: require('../../assets/sounds/levelup.wav'),
  alarm: require('../../assets/sounds/alarm.wav'),
  vai: require('../../assets/sounds/vai.wav'),
} as const;

export type SoundName = keyof typeof SOURCES;

/*
 * Hai cách phát âm thanh:
 *  - Trình duyệt (web): Web Audio — nạp sẵn toàn bộ âm thanh vào bộ nhớ một lần, mỗi lần phát chỉ
 *    tạo một "nguồn phát" siêu nhẹ. Nhanh và không giật, kể cả khi bấm phím dồn dập.
 *    (Cách cũ phải tua lại cả một file âm thanh mỗi lần bấm → giật trên điện thoại.)
 *  - App (iPhone/Android): expo-audio như trước.
 */
const IS_WEB = Platform.OS === 'web';

let enabled = true;
let loaded = false;
const SETTING_KEY = 'settings:sound';

// ---------------- Web Audio ----------------
type AC = AudioContext;
let ctx: AC | null = null;
const voices: { source: AudioBufferSourceNode; gain: GainNode; priority: number }[] = [];
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
const buffers = new Map<string, AudioBuffer>();
const unlockListeners: (() => void)[] = [];
let audioUnlocked = false;
function notifyUnlocked() { audioUnlocked = true; unlockListeners.splice(0).forEach(f => f()); }

/** Trả về bộ trộn âm thanh của web (tạo khi cần). null nếu không phải web. */
export function webAudio(): { ctx: AC; music: GainNode } | null {
  if (!IS_WEB || typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.9;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3; limiter.knee.value = 3; limiter.ratio.value = 4;
    limiter.attack.value = 0.003; limiter.release.value = 0.12;
    sfxBus.connect(limiter).connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(limiter);
  }
  return { ctx, music: musicBus! };
}

/** Nạp một file âm thanh (web) thành AudioBuffer, có bộ nhớ đệm */
export async function loadWebBuffer(key: string, mod: number): Promise<AudioBuffer | null> {
  const a = webAudio();
  if (!a) return null;
  const hit = buffers.get(key);
  if (hit) return hit;
  try {
    const uri = Asset.fromModule(mod).uri;
    const data = await (await fetch(uri)).arrayBuffer();
    const buf = await new Promise<AudioBuffer>((res, rej) => a.ctx.decodeAudioData(data, res, rej));
    buffers.set(key, buf);
    return buf;
  } catch {
    return null;
  }
}

/** Trình duyệt chỉ cho phát tiếng sau lần chạm/bấm đầu tiên — gọi fn khi đã được phép */
export function onAudioUnlocked(fn: () => void) {
  if (audioUnlocked) fn(); else unlockListeners.push(fn);
}

function setupWebUnlock() {
  if (typeof document === 'undefined') return;
  const unlock = () => {
    const a = webAudio();
    if (!a) return;
    if (a.ctx.state === 'running') { notifyUnlocked(); return; }
    void a.ctx.resume().then(() => {
      if (a.ctx.state === 'running') {
        // Giữ khả năng khôi phục tiếng sau khi Safari tạm dừng âm thanh.
        notifyUnlocked();
      }
    }).catch(() => {});
  };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('touchend', unlock, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) unlock(); });
}

function playWeb(name: SoundName, volume = 1, rate = 1, priority = 1) {
  const a = webAudio(), buf = buffers.get(name);
  if (!a || !buf || !sfxBus || a.ctx.state !== 'running') return;
  if (voices.length >= 8) {
    const low = voices.reduce((best,v)=>v.priority < best.priority ? v : best, voices[0]);
    if (low.priority > priority) return;
    low.source.stop(); voices.splice(voices.indexOf(low),1);
  }
  const src = a.ctx.createBufferSource(), gain = a.ctx.createGain();
  src.buffer = buf; src.playbackRate.value = rate; gain.gain.value = volume;
  src.connect(gain).connect(sfxBus);
  const voice = { source: src, gain, priority }; voices.push(voice);
  src.onended = () => { const i=voices.indexOf(voice); if(i>=0)voices.splice(i,1); src.disconnect(); gain.disconnect(); };
  src.start();
}

// ---------------- App (expo-audio) ----------------
/** Âm bấm phím được gọi rất dồn dập, nên dùng vài player luân phiên để không bị cắt tiếng. */
const KEY_POOL = 3;
const players = new Map<SoundName, AudioPlayer>();
const keyPlayers: AudioPlayer[] = [];
let keyIndex = 0;

function start(p: AudioPlayer) {
  // Tua về đầu rồi phát, để cùng một âm có thể phát lại liên tục
  void p.seekTo(0).then(() => p.play()).catch(() => {});
}

/** Gọi một lần khi mở app: nạp sẵn mọi âm thanh để phát không bị trễ. */
export async function initSounds() {
  if (loaded) return;
  loaded = true;
  try {
    enabled = (await AsyncStorage.getItem(SETTING_KEY)) !== 'off';
  } catch {
    enabled = true;
  }

  if (IS_WEB) {
    setupWebUnlock();
    // Nạp trước để khi được phép phát là có tiếng ngay
    webAudio();
    await Promise.all((Object.keys(SOURCES) as SoundName[]).map((n) => loadWebBuffer(n, SOURCES[n])));
    return;
  }

  try {
    // Tôn trọng nút gạt im lặng của iPhone, và không làm tắt nhạc người chơi đang nghe
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
  } catch {
    // bỏ qua
  }
  for (const name of Object.keys(SOURCES) as SoundName[]) {
    if (name === 'key') continue;
    players.set(name, createAudioPlayer(SOURCES[name]));
  }
  for (let i = 0; i < KEY_POOL; i++) {
    const p = createAudioPlayer(SOURCES.key);
    p.volume = 0.5;
    keyPlayers.push(p);
  }
}

export function play(name: SoundName, options: { volume?: number; rate?: number; priority?: number } = {}) {
  if (!enabled || isOff('sound')) return;
  if (IS_WEB) {
    playWeb(name, options.volume ?? (name === 'key' ? 0.35 : 1), options.rate ?? 1, options.priority ?? (name === 'key' ? 0 : 2));
    return;
  }
  if (name === 'key') {
    const p = keyPlayers[keyIndex];
    keyIndex = (keyIndex + 1) % KEY_POOL;
    if (p) { p.volume = options.volume ?? 0.5; p.setPlaybackRate(options.rate ?? 1); start(p); }
    return;
  }
  const p = players.get(name);
  // iOS chỉ cho đọc playbackRate; phải gọi hàm để đổi tốc độ phát.
  if (p) { p.volume = options.volume ?? 1; p.setPlaybackRate(options.rate ?? 1); start(p); }
}

/** Âm câu đúng cao dần theo combo, tạo cảm giác "leo thang" */
export function playCorrect(combo: number) {
  const feel = comboFeel(combo);
  const name: SoundName = feel.stage ? `comboStage${feel.stage}` as SoundName : `correct${Math.min(Math.max(combo-1,0),7)}` as SoundName;
  play(name, { volume: feel.stage < 2 ? 0.64 + feel.power * 0.16 : 0.72 + feel.power * 0.10, rate: 1 + feel.progress * (feel.stage<2?0.12:0.035) + (feel.stage === 5 ? feel.accent * 0.012 : 0), priority: 1 });
}

export function isSoundOn() {
  return enabled;
}

export async function setSoundOn(on: boolean) {
  enabled = on;
  try {
    await AsyncStorage.setItem(SETTING_KEY, on ? 'on' : 'off');
  } catch {
    // bỏ qua
  }
}
