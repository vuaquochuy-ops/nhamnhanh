import AsyncStorage from '@react-native-async-storage/async-storage';
/**
 * Nhạc nền thích ứng: 5 lớp nhạc tự sáng tác (assets/music), cùng độ dài 16 giây, chạy khớp nhịp:
 *   A: bass + hợp âm      B: trống
 *   C: giai điệu rải      D: cao trào (hi-hat dồn, vỗ tay, giai điệu chính)
 *
 *   Đền: hợp xướng, đàn lia, chuông đền (music-temple), cùng 16 giây để chạy chung pha
 *
 * Màn hình chính: chỉ lớp A, nhẹ nhàng.
 * Trong trận: A + B, và combo càng "nóng" thì càng bật thêm C, D.
 * Ngôi đền: chỉ lớp Đền, tắt hết bốn lớp kia.
 */
import {Platform} from 'react-native';
import {AudioPlayer, createAudioPlayer} from 'expo-audio';
import {musicPreference,publishAudioPreferences} from './preferences';
import {loadWebBuffer, onAudioUnlocked, webAudio} from './sounds';
import {isOff} from '../debug';

import {prepareNativeAudio} from './nativeSession';

/* eslint-disable @typescript-eslint/no-require-imports */
const LAYERS = [
  require('../../assets/music/music-a.wav'),
  require('../../assets/music/music-b.wav'),
  require('../../assets/music/music-c.wav'),
  require('../../assets/music/music-d.wav'),
  require('../../assets/music/music-temple.wav'),
];

export type MusicScene = 'off' | 'menu' | 'game' | 'temple';

/** Âm lượng từng lớp [A, B, C, D, Đền] theo cảnh và độ nóng */
const MIX: Record<string, number[]> = {
  off: [0, 0, 0, 0, 0],
  menu: [0.45, 0, 0.12, 0, 0],
  temple: [0, 0, 0, 0, 0.9],
};
const MASTER = 0.5;
const SETTING_KEY = 'settings:music';
const IS_WEB = Platform.OS === 'web';

let musicOn = true;
let preferenceRevision=0;
let scene: MusicScene = 'off';
let intensity = 0;
let duckUntil = 0, duckTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;
let starting = false;

// Web
let webGains: GainNode[] = [];
// App
let players: AudioPlayer[] = [];
let nativeRunning = false;
const nativeVolumes=new WeakMap<AudioPlayer,number>();
let nativeActive=true,nativeFailed=false;
let nativeSubscriptions:{remove:()=>void}[]=[];
let recoveryTimer:ReturnType<typeof setTimeout>|null=null,recoveryAttempts=0;
let initialization:Promise<void>|null=null;
const nativeShouldRun=()=>musicOn&&nativeActive&&scene!=='off'&&!isOff('music');
function cancelRecovery(){if(recoveryTimer)clearTimeout(recoveryTimer);recoveryTimer=null;}
function scheduleRecovery(){
  if(IS_WEB||!nativeShouldRun()||recoveryTimer||recoveryAttempts>=3)return;
  recoveryTimer=setTimeout(()=>{
    recoveryTimer=null;
    recoveryAttempts++;
    void recoverNativeMusic().catch(scheduleRecovery);
  },600*(recoveryAttempts+1));
}
function disposeNativeMusic(){
  for(const sub of nativeSubscriptions){try{sub.remove();}catch{}}
  nativeSubscriptions=[];
  for(const p of players){
    try{p.pause();}catch{}
    try{p.remove();}catch{}
  }
  players=[];started=false;nativeRunning=false;nativeFailed=false;
}
async function recoverNativeMusic(){
  await initMusic();
  if(isOff('music'))return;
  await prepareNativeAudio();
  if(!musicOn||!nativeActive){applyMix(true);return;}
  if(nativeFailed)disposeNativeMusic();
  startApp();applyMix(true);
}


function targetMix(): number[] {
  if (!isMusicOn()) return MIX.off;
  if (scene === 'game') {
    const k = Math.min(5.6, Math.max(0, intensity));
    return [0.45, 0.5 + k * 0.035, Math.min(0.62, k * 0.16), Math.max(0, Math.min(0.95, (k - 1) * 0.24)), 0];
  }
  return MIX[scene];
}

function applyMix(force=false) {
  const duck = Date.now() < duckUntil ? 0.3 : 1;
  const mix = targetMix().map(v => v * duck);
  if (IS_WEB) {
    const a = webAudio();
    if (!a) return;
    webGains.forEach((g, i) => g.gain.setTargetAtTime(mix[i] * MASTER, a.ctx.currentTime, duck < 1 ? 0.018 : 0.14));
    return;
  }
  const shouldRun=nativeShouldRun();
  const allReady=!nativeFailed&&players.length===LAYERS.length&&players.every(p=>p.isLoaded!==false);
  let applied=true;
  players.forEach((p, i) => {
    const volume=mix[i]*MASTER;
    try {
      if(nativeVolumes.get(p)!==volume){p.volume=volume;nativeVolumes.set(p,volume);}
      // Keep even zero-volume layers running in the same phase. Only a global
      // mute/off pauses every layer, never an individual intensity layer.
      if(!shouldRun){if(force||nativeRunning||p.playing)p.pause();}
      else if(allReady&&(force||!nativeRunning||p.playing===false))p.play();
    } catch { applied=false; /* Retry on the next mix update after interruption. */ }
  });
  if(!shouldRun)nativeRunning=false;
  else if(applied&&allReady)nativeRunning=true;
  if(shouldRun&&(nativeFailed||!applied||players.length!==LAYERS.length))scheduleRecovery();
  else if(shouldRun&&allReady&&players.every(p=>p.playing!==false)){recoveryAttempts=0;cancelRecovery();}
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
    src.start(at); // mọi lớp bắt đầu đúng cùng một thời điểm → luôn khớp nhịp
    return g;
  });
  started = true;
  starting = false;
  applyMix();
}

function startApp() {
  if (started || !musicOn || !nativeActive) return;
  const pending: AudioPlayer[] = [];
  try { for (const m of LAYERS) {
    const p = createAudioPlayer(m,{updateInterval:1000,keepAudioSessionActive:true});
    pending.push(p);
    p.loop = true;
    p.volume = 0;
  }
  players = pending;
  for(const p of players){
    const sub=p.addListener?.('playbackStatusUpdate',status=>{
      if(!players.includes(p))return;
      if(status.error){nativeFailed=true;scheduleRecovery();return;}
      // isLoaded is separate from construction. Start every layer together after
      // the last local asset becomes ready, and retry unexpected pauses later.
      if(status.isLoaded&&!nativeRunning)applyMix();
      if(nativeShouldRun()&&status.isLoaded&&status.playing===false&&p.playing===false)scheduleRecovery();
      if(nativeShouldRun()&&status.playing&&players.every(layer=>layer.playing!==false)){
        recoveryAttempts=0;cancelRecovery();
      }
    });
    if(sub)nativeSubscriptions.push(sub);
  }
  // All layers share a running loop so intensity changes stay in sync. Muting
  // pauses them through applyMix; an initially muted app never creates them.
  nativeRunning = false;
  started = true;
  applyMix();
  } catch {
    for (const p of pending) { try { p.remove(); } catch {} }
    disposeNativeMusic();scheduleRecovery();
  }
}

/** Gọi một lần khi mở app */
export function initMusic():Promise<void>{
  initialization ??= initializeMusic();return initialization;
}
async function initializeMusic() {
  await musicPreference.init();
  musicOn=musicPreference.get();
  publishAudioPreferences({music:musicOn});
  applyMix();
  if (isOff('music')) return; // chế độ chẩn đoán: không nạp nhạc
  if (IS_WEB) {
    // Trình duyệt chỉ cho phát nhạc sau lần chạm/bấm đầu tiên
    onAudioUnlocked(() => void startWeb());
  } else {
    await prepareNativeAudio();
    startApp();
  }
}

/** Restore requested music after returning to the app, even if a player stopped. */
export function resumeMusic(){
  if(IS_WEB)return;
  nativeActive=true;recoveryAttempts=0;
  void recoverNativeMusic().catch(scheduleRecovery);
}
export function suspendMusic(){
  if(IS_WEB)return;
  nativeActive=false;cancelRecovery();applyMix(true);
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
  musicOn=on;
  const saved=musicPreference.set(on);
  recoveryAttempts=0;cancelRecovery();
  if(on&&!IS_WEB&&!isOff('music'))void recoverNativeMusic().catch(scheduleRecovery);
  applyMix(true);
  await saved;
}
