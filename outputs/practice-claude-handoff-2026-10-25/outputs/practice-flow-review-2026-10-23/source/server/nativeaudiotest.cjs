const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const esbuild = require('esbuild');

(async () => {
  const root = path.join(__dirname, '..');
  const build = await esbuild.build({
    entryPoints: [path.join(root, 'src/audio/sounds.ts')],
    bundle: true, write: false, platform: 'node', format: 'cjs',
    define: { __DEV__: 'false' },
    plugins:[require('./localizationLegacyMock.cjs'),{ name: 'native-audio-contract', setup(b) {
      b.onResolve({ filter: /^(react-native|expo-audio|expo-asset|@react-native-async-storage\/async-storage)$/ }, a => ({ path: a.path, namespace: 'test' }));
      b.onLoad({ filter: /.*/, namespace: 'test' }, a => ({ loader: 'js', contents: {
        'react-native': "export const Platform={OS:'ios'};",
        'expo-audio': 'export const createAudioPlayer=__ctx.createPlayer,setAudioModeAsync=async()=>{};',
        'expo-asset': 'export const Asset={};',
        '@react-native-async-storage/async-storage': 'export default {getItem:async()=>null,setItem:async()=>{}};',
      }[a.path] }));
      b.onLoad({ filter: /\.wav$/ }, a => ({ loader: 'js', contents: `module.exports = ${JSON.stringify(path.basename(a.path))};` }));
    } }],
  });
  const players = [], calls = [];
  const context = { createPlayer(source) {
    let rate = 1;
    // Expo iOS chỉ có getter playbackRate; đổi tốc độ bằng setPlaybackRate.
    const player = {
      source, volume: 1,
      get playbackRate() { return rate; },
      setPlaybackRate(value) { rate = value; calls.push(['rate', source, value]); },
      async seekTo(value) { assert.equal(value, 0); },
      play() { calls.push(['play', source, rate, this.volume]); },
    };
    players.push(player);
    return player;
  } };
  const sandbox = { module: { exports: {} }, exports: null, __ctx: context, console };
  sandbox.exports = sandbox.module.exports;
  vm.runInNewContext('"use strict";\n' + build.outputFiles[0].text, sandbox);
  const audio = sandbox.module.exports;
  audio.play('count'); // Chưa nạp xong không được làm hỏng đếm ngược.
  await audio.initSounds();
  const count = players.length;
  await audio.initSounds();
  assert.equal(players.length, count);
  for (const name of ['count', 'go', 'win', 'lose', 'wrong', 'combo']) audio.play(name);
  audio.play('count', { rate: 1.2, volume: 0.8 });
  for (let i = 0; i < 6; i++) audio.play('key', { rate: 0.9, volume: 0.4 });
  for (let combo = 1; combo <= 40; combo++) audio.playCorrect(combo);
  await new Promise(resolve => setImmediate(resolve));
  assert(calls.some(c => c[0] === 'play' && c[1] === 'count.wav' && c[2] === 1.2 && c[3] === 0.8));
  assert.equal(calls.filter(c => c[0] === 'play' && c[1] === 'key.wav' && c[2] === 0.9 && c[3] === 0.4).length, 6);
  assert.equal(players.filter(p => p.source === 'key.wav').length, 3);
  assert.equal(calls.filter(c => c[0] === 'play').length, 53);
  const beforeMute = calls.length;
  await audio.setSoundOn(false);
  audio.play('count'); audio.play('key'); audio.playCorrect(10);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, beforeMute);
  await audio.setSoundOn(true);
  audio.play('count');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls.at(-1), ['play', 'count.wav', 1, 1]);
  console.log('PASS: âm native dùng API đổi tốc độ đúng, đếm ngược/combo/phím và công tắc tiếng giữ nguyên.');
})().catch(error => { console.error(error); process.exitCode = 1; });
