import AsyncStorage from '@react-native-async-storage/async-storage';
import {logAudioLatency, type AudioLatencyProbe} from './androidLatency';
import {Platform} from 'react-native';
import {AudioPlayer, createAudioPlayer} from 'expo-audio';
import {prepareNativeAudio} from './nativeSession';
import {prepareBufferedSounds, playBufferedSound, setBufferedSoundOn, prepareBufferedHaptics} from './bufferedFeedback';
import {Asset} from 'expo-asset';
import {soundPreference,publishAudioPreferences} from './preferences';
import {comboFeel} from '../engine/feel';
import {isOff} from '../debug';


/* eslint-disable @typescript-eslint/no-require-imports */
const SOURCES = {
  sixSeven:require('../../assets/sounds/six-seven-f.mp3'),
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
  /** Học Hành: tiếng bút chì dựng lại từ bản Web Audio (scripts/generate-hoc-hanh-pencil.py). */
  pencil: require('../../assets/sounds/pencil.wav'),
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
let preferenceRevision=0;
let loaded = false;
let initialization:Promise<void>|null=null;
let warming:Promise<void>|null=null;
let buffered=false;
let gameSoundsReady=false;
export const areGameSoundsReady=()=>IS_WEB||gameSoundsReady;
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

function playWeb(name: string, volume = 1, rate = 1, priority = 1) {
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

/** Play an already-decoded lazy effect through the existing preference/limiter/voice budget. */
export function playLoadedWebSound(key: string, options: { volume?: number; priority?: number } = {}) {
  if (!IS_WEB || !isSoundOn() || isOff('sound')) return;
  playWeb(key, options.volume ?? 1, 1, options.priority ?? 2);
}

// ---------------- App (expo-audio) ----------------
/** Âm bấm phím được gọi rất dồn dập, nên dùng vài player luân phiên để không bị cắt tiếng. */
const KEY_POOL = 3;
const players = new Map<SoundName, AudioPlayer>();
const keyPlayers: AudioPlayer[] = [];
let keyIndex = 0;
const nativeSettings=new WeakMap<AudioPlayer,{volume:number;rate:number}>();
const nativeStarts=new WeakMap<AudioPlayer,number>();
const nativeRewinds=new WeakMap<AudioPlayer,Promise<void>>();
let soundEpoch=0;

function rewind(p:AudioPlayer):Promise<void> {
  const existing=nativeRewinds.get(p);
  if(existing)return existing;
  const pending=p.seekTo(0);
  nativeRewinds.set(p,pending);
  const clear=()=>{if(nativeRewinds.get(p)===pending)nativeRewinds.delete(p);};
  void pending.then(clear,clear);
  return pending;
}

function playerFor(name: SoundName): AudioPlayer | undefined {
  const cached = players.get(name);
  if (cached) {
    if(Platform.OS==='android'){players.delete(name);players.set(name,cached);}
    return cached;
  }
  try {
    // Android giới hạn AudioTrack: giữ pool phím riêng và tối đa 8 cue gần đây.
    // Ưu tiên thu hồi cue đã dừng trước để không cắt tiếng đang phát.
    if(Platform.OS==='android'&&players.size>=8){
      const idle=[...players].find(([,p])=>!p.playing),old=idle??players.entries().next().value;
      if(old){players.delete(old[0]);nativeStarts.set(old[1],(nativeStarts.get(old[1])??0)+1);old[1].remove();}
    }
    const player = createAudioPlayer(SOURCES[name], {keepAudioSessionActive:true,updateInterval:1000});
    players.set(name, player);
    return player;
  } catch { return undefined; }
}

function configure(p:AudioPlayer,volume:number,rate:number){
  const previous=nativeSettings.get(p);
  // Setting an unchanged rate still enters AVPlayer and reconfigures its pitch algorithm.
  if(previous?.volume!==volume)p.volume=volume;
  if(previous?.rate!==rate)p.setPlaybackRate(rate);
  nativeSettings.set(p,{volume,rate});
}

function start(p: AudioPlayer, probe?: AudioLatencyProbe) {
  const version=(nativeStarts.get(p)??0)+1,epoch=soundEpoch;
  nativeStarts.set(p,version);
  // Prepared/new key voices can play now. Seeking even at zero adds an asynchronous
  // AVPlayer round trip to every tap (including the first digit).
  if (!nativeRewinds.has(p) && p.currentTime === 0 && !p.playing) { p.play(); logAudioLatency(probe,'play-command'); return; }
  // Tua về đầu rồi phát, để cùng một âm có thể phát lại liên tục
  void rewind(p).then(() => {
    // A slow native seek must not start an older request, or play after the mute switch.
    if(enabled&&epoch===soundEpoch&&nativeStarts.get(p)===version){p.play();logAudioLatency(probe,'play-command',true);}else logAudioLatency(probe,'superseded',true);
  }).catch(() => {logAudioLatency(probe,'unavailable',true);});
}

/** Web preloads buffers; native prepares keys/countdown and loads other cues on demand. */
export function initSounds():Promise<void> {
  initialization ??= initializeSounds();
  return initialization;
}
async function initializeSounds() {
  await soundPreference.init();
  enabled=soundPreference.get();
  publishAudioPreferences({sound:enabled});

  if (IS_WEB) {
    setupWebUnlock();
    // Nạp trước để khi được phép phát là có tiếng ngay
    webAudio();
    await Promise.all((Object.keys(SOURCES) as SoundName[]).map((n) => loadWebBuffer(n, SOURCES[n])));
    loaded = true;
    return;
  }

  await prepareNativeAudio();
  if(!isOff('haptic'))prepareBufferedHaptics();
  buffered = await prepareBufferedSounds(SOURCES);
  setBufferedSoundOn(enabled);
  if(buffered){loaded=true;return;}
  // Fallback for Android and older development binaries: stage initial keys and
  // countdown, then prepareGameSounds warms all other cues before gameplay.
  playerFor('count'); playerFor('go');
  for (let i = 0; i < KEY_POOL; i++) {
    try {
      const p = createAudioPlayer(SOURCES.key,{keepAudioSessionActive:true,updateInterval:1000});
      keyPlayers.push(p);
      configure(p,0.35,1);
      // Rewind idle keys when their short sound finishes, rather than waiting
      // until the next finger arrives. Share an in-flight rewind with start().
      p.addListener?.('playbackStatusUpdate',status=>{
        if(status.didJustFinish){try{void rewind(p).catch(()=>{});}catch{}}
      });
    } catch { /* A failed optional audio voice must not reject app startup. */ }
  }
  loaded=true;
}

/** Native fallback warms every cue in small batches off the first touch. */
export function prepareGameSounds():Promise<void> {
  warming ??= (async()=>{
    await initSounds();
    if(!IS_WEB&&!isOff('haptic'))prepareBufferedHaptics();
    if(IS_WEB||buffered){gameSoundsReady=true;return;}
    const ready:Promise<void>[]=[];
    if(Platform.OS==='android'){
      // Nạp asset không đồng nghĩa tạo player/decoder cho mọi file WAV cùng lúc.
      await Promise.all(Object.values(SOURCES).map(source=>Asset.fromModule(source).downloadAsync().catch(()=>null)));
      for(const name of ['count','go'] as SoundName[]){const player=playerFor(name);if(player)ready.push(waitForPlayer(player));}
      for(const player of keyPlayers)ready.push(waitForPlayer(player));
      await Promise.all(ready);gameSoundsReady=true;return;
    }
    for(const name of Object.keys(SOURCES) as SoundName[]){
      if(name==='key')continue;
      const player=playerFor(name);
      if(player)ready.push(waitForPlayer(player));
      // Yield between assets instead of constructing dozens in one JS task.
      await new Promise<void>(resolve=>setTimeout(resolve,0));
    }
    for(const player of keyPlayers)ready.push(waitForPlayer(player));
    await Promise.all(ready);
    gameSoundsReady=true;
  })();
  return warming;
}

function waitForPlayer(player:AudioPlayer):Promise<void>{
  // Wait for the backend's ready event without an audible/muted trial playback.
  if(player.isLoaded||typeof player.isLoaded!=='boolean')return Promise.resolve();
  return new Promise(resolve=>{
    let subscription:{remove:()=>void}|undefined;
    const done=()=>{clearTimeout(timer);subscription?.remove();resolve();};
    const timer=setTimeout(done,3000);
    try{
      subscription=player.addListener('playbackStatusUpdate',status=>{if(status.isLoaded||status.error)done();});
      if(player.isLoaded)done();
    }catch{done();}
  });
}

export function play(name: SoundName, options: { volume?: number; rate?: number; priority?: number; latencyProbe?: AudioLatencyProbe } = {}) {
  if (!enabled || isOff('sound')) {logAudioLatency(options.latencyProbe,'muted');return;}
  if (IS_WEB) {
    playWeb(name, options.volume ?? (name === 'key' ? 0.35 : 1), options.rate ?? 1, options.priority ?? (name === 'key' ? 0 : 2));
    return;
  }
  if(playBufferedSound(name,options.volume??(name==='key'?0.35:1),options.rate??1,options.priority??(name==='key'?0:2)))return;
  try { if (name === 'key') {
    const p = keyPlayers[keyIndex];
    keyIndex = (keyIndex + 1) % Math.max(1,keyPlayers.length);
    if (p) { configure(p,options.volume ?? 0.35,options.rate ?? 1); start(p, options.latencyProbe); }else logAudioLatency(options.latencyProbe,'unavailable');
    return;
  }
  const p = loaded ? playerFor(name) : undefined;
  // iOS chỉ cho đọc playbackRate; phải gọi hàm để đổi tốc độ phát.
  if (p) { configure(p,options.volume ?? 1,options.rate ?? 1); start(p); }
  } catch { logAudioLatency(options.latencyProbe,'unavailable'); /* Native audio can throw during interruption; gameplay must continue. */ }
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
  if(!on)soundEpoch++;
  enabled=on;
  if(!IS_WEB)setBufferedSoundOn(on);
  await soundPreference.set(on);
}
