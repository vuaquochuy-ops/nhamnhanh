const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const esbuild = require('esbuild');

(async () => {
  const root = path.join(__dirname, '..');
  const build = await esbuild.build({
    entryPoints: [path.join(root, 'src/components/NumPad.tsx')],
    bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
    plugins:[require('./localizationLegacyMock.cjs'),{ name: 'native-pad-events', setup(b) {
      b.onResolve({ filter: /^(react|react\/jsx-runtime|react-native|react-native-safe-area-context|@react-native-async-storage\/async-storage)$/ }, a => ({ path: a.path, namespace: 'test' }));
      b.onResolve({ filter: /\/(haptics|sounds|engagement)$|^\.\/(PlaySurface|useKeyboardKeys)$/ }, a => ({ path: a.path, namespace: 'test' }));
      b.onLoad({ filter: /.*/, namespace: 'test' }, a => ({ loader: 'js', contents: {
        'react': 'export const memo=f=>f,useContext=c=>c,useEffect=()=>{},useSyncExternalStore=(s,g)=>g();export const {useRef,useState,useMemo,useCallback,useLayoutEffect}=__ctx.hooks;',
        'react/jsx-runtime': 'export const jsx=(type,props)=>({type,props}),jsxs=jsx;',
        'react-native': "export const Platform={OS:'ios'},Pressable='Pressable',View='View',Text='Text',StyleSheet={create:s=>s,absoluteFill:{}},useWindowDimensions=()=>({width:390,height:844});class V{constructor(v){this.v=v;}setValue(v){this.v=v;__ctx.anim.push(['set',v]);}stopAnimation(){}interpolate(){return this;}}export const Animated={View:'Animated.View',Value:V,timing:(v,c)=>({start(){__ctx.anim.push(['timing',c.toValue,c.duration,c.delay,c.useNativeDriver]);v.v=c.toValue;}})};",
        'react-native-safe-area-context': 'export const useSafeAreaInsets=()=>({top:59,bottom:34});',
        '@react-native-async-storage/async-storage': 'export default {getItem:async()=>null};',
        './PlaySurface': 'export const PlayPadHeight=280,PlayPadCompact=true;',
        './useKeyboardKeys': 'export const useKeyboardKeys=()=>{};',
        '../audio/haptics': "export const haptic=()=>__ctx.calls.push(['haptic']);",
        '../audio/sounds': "export const play=()=>__ctx.calls.push(['sound']);",
        './engagement': 'export const inputDiagnostic=()=>{};',
      }[a.path] ?? 'export const inputDiagnostic=()=>{};' }));
    } }],
  });
  const ctx = { calls: [],cursor:0,slots:[],layout:[],anim:[] };
  const memoValue=(fn,deps)=>{const index=ctx.cursor++,old=ctx.slots[index];if(!old||deps.some((v,i)=>v!==old.deps[i]))ctx.slots[index]={deps,value:fn()};return ctx.slots[index].value;};
  ctx.hooks={useRef:v=>{const index=ctx.cursor++;return ctx.slots[index]??=( {current:v} );},useState:v=>{const r=ctx.hooks.useRef(v);return[r.current,v=>{r.current=v;}];},useMemo:memoValue,useCallback:(fn,deps)=>memoValue(()=>fn,deps),useLayoutEffect:fn=>ctx.layout.push(fn)};
  let nextFrame=0;const frames=new Map();
  const flushFeedback=()=>{for(const [id,fn] of [...frames]){frames.delete(id);fn();}};
  const sandbox = { module: { exports: {} }, __ctx: ctx, console, setTimeout, clearTimeout,requestAnimationFrame:fn=>{const id=++nextFrame;frames.set(id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id) };
  vm.runInNewContext(build.outputFiles[0].text, sandbox);
  const { NumPad } = sandbox.module.exports;
  let lastRows,fastSlot=0;
  function render(disabled = false, inputVersion=7) {
    ctx.cursor=0;fastSlot=0;
    const tree = NumPad({ inputVersion, disabled, onPress: (key, stamp) => ctx.calls.push(['input', key, stamp.version]) });
    while(ctx.layout.length)ctx.layout.shift()();
    lastRows=tree.props.children;
    const keys = new Map();
    function walk(node) {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      if (node.type === 'Pressable' || node.type === 'Animated.View' && node.props.accessible) keys.set(node.props.accessibilityLabel, node.props);
      // Bàn phím B: mỗi phím là FastKey; dựng nó bằng hook riêng của phím đó.
      if (typeof node.type === 'function') { const saved=ctx.cursor;ctx.cursor=1000+fastSlot++*10;const out=node.type(node.props);ctx.cursor=saved;return walk(out); }
      walk(node.props?.children);
    }
    walk(tree);
    return keys;
  }
  const keys = render();
  const inputs = () => ctx.calls.filter(c => c[0] === 'input').map(c => c[1]);
  const changed = [{ identifier: 7 }, { identifier: 8 }];
  // Fabric's payload takes its top-level identifier from the first changed touch
  // for BOTH targets. The second key must use targetTouches, not that identifier.
  const first = { nativeEvent: { identifier: 7, changedTouches: changed, targetTouches: [changed[0]] } };
  const second = { nativeEvent: { identifier: 7, changedTouches: changed, targetTouches: [changed[1]] } };
  keys.get('1').onTouchStart(first);
  keys.get('2').onTouchStart(second);
  assert.deepEqual(inputs(), ['1', '2'], 'Two simultaneous fingers must enter both digits');
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.calls)), [['input', '1', 7], ['haptic'], ['sound'], ['input', '2', 7], ['haptic'], ['sound']], 'Input commits first and prepared feedback dispatches in the same touch, with no animation-frame delay');
  assert.equal(frames.size,0,'Numeric touch must not wait for a frame to dispatch sound/haptic');
  flushFeedback();
  assert.equal(ctx.calls.filter(c=>c[0]==='haptic').length,2,'Every accepted touch retains feedback');
  assert.equal(ctx.calls.filter(c=>c[0]==='sound').length,2);
  keys.get('1').onTouchStart(first);
  keys.get('2').onTouchStart(second);
  assert.equal(keys.get('1').onPress,undefined,'Native keys have no press-release path that could enter twice');
  assert.equal(inputs().length, 2, 'Re-entry and touch release cannot enter extra digits');
  keys.get('1').onTouchEnd(first);
  // Reverse target delivery order with the same identifiers after lifting.
  keys.get('2').onTouchStart(second);
  keys.get('1').onTouchStart(first);
  assert.deepEqual(inputs(), ['1', '2', '2', '1']);
  keys.get('2').onTouchCancel(second);
  keys.get('1').onTouchStart(first);
  assert.equal(inputs().at(-1), '1', 'Cancelled fingers can be used immediately again');
  keys.get('1').onTouchEnd(first);
  // Two changed fingers on one key produce two entries, including repeated digits.
  keys.get('1').onTouchStart({ nativeEvent: { identifier: 7, changedTouches: changed, targetTouches: changed } });
  assert.deepEqual(inputs().slice(-2), ['1', '1']);
  keys.get('1').onTouchEnd(first);
  // Legacy native event shape, deletion, clear and assistive activation still work.
  keys.get('Xoá một số').onTouchStart({ nativeEvent: { identifier: 9 } });
  keys.get('Xoá một số').onTouchEnd({ nativeEvent: { identifier: 9 } });
  keys.get('Xoá hết').onAccessibilityTap();
  keys.get('0').onAccessibilityTap();
  assert.deepEqual(inputs().slice(-3), ['del', 'clear', '0']);
  // Bàn phím B: hai ngón chồng nhau → hai phím cùng lún; phím chỉ nhả khi ngón của chính nó nhấc.
  const kb=render();ctx.anim.length=0;
  kb.get('4').onTouchStart({nativeEvent:{identifier:21}});
  kb.get('5').onTouchStart({nativeEvent:{identifier:22}});
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.anim)),[['set',1],['set',1]],'Each touched key presses down immediately, several at once');
  kb.get('4').onTouchEnd({nativeEvent:{identifier:21}});
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.anim.at(-1))),['timing',0,60,30,true],'Release after ~30 ms + 60 ms on the native driver, no 130 ms hold');
  const beforeCancel=ctx.anim.length;
  kb.get('5').onTouchCancel({nativeEvent:{identifier:22}});
  assert.equal(ctx.anim.length,beforeCancel+1,'Cancelled finger releases its key');
  kb.get('5').onTouchStart({nativeEvent:{identifier:22}});
  assert.equal(inputs().at(-1),'5','Cancelled finger can type again at once');
  kb.get('5').onTouchEnd({nativeEvent:{identifier:22}});
  assert.equal(inputs().slice(-3).join(''),'455');
  flushFeedback();
  const originalRows=lastRows;
  for(let version=8;version<=108;version++){
    const updated=render(false,version);
    assert.equal(lastRows,originalRows,'Advancing a question reuses all twelve key elements');
    updated.get('3').onTouchStart({nativeEvent:{identifier:99}});
    updated.get('3').onTouchEnd({nativeEvent:{identifier:99}});
    assert.equal(ctx.calls.filter(c=>c[0]==='input').at(-1)[2],version,'Reused key handlers stamp the newly committed question version');
  }
  flushFeedback();
  const beforeDisabled = ctx.calls.length;
  const disabled = render(true);ctx.anim.length=0;
  disabled.get('1').onTouchStart(first);
  disabled.get('0').onAccessibilityTap();
  assert.equal(ctx.calls.length, beforeDisabled, 'Countdown/end cannot accept input or feedback');
  assert.equal(ctx.anim.filter(a=>a[0]==='set').length,0,'Disabled keys do not press down');
  console.log('PASS: native pad handles simultaneous fingers, repeated digits, cancel/re-entry, assistive activation and input before feedback.');
})().catch(error => { console.error(error); process.exitCode = 1; });
