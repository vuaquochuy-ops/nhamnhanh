// Dựng thật các màn mới của 1.0.3 (bảng Bỏ quảng cáo đủ trạng thái, nút No ads, nhóm ADS, đổi tên) ở tiếng Anh
// và báo lỗi nếu còn chữ có dấu tiếng Việt (không miễn tên riêng: bản tiếng Anh dùng Math Crunch / Math Bootcamp, Huy chốt 27/11). Tiếng Việt: kiểm câu chốt trong mẫu UI.
const assert = require('node:assert/strict'), path = require('node:path'), vm = require('node:vm'), esbuild = require('esbuild');
(async () => {
  const root = path.join(__dirname, '..');
  const built = await esbuild.build({
    stdin: { contents: `export {RemoveAdsSheet,NoAdsButton,AdsSettingsGroup} from './src/monetization/RemoveAds';export {AccountNameForm,AccountNameLink} from './src/components/AccountNameEditor';export {chooseLanguage} from './src/i18n/store';export {renderToStaticMarkup} from 'react-dom/server';export {createElement} from 'react';`, resolveDir: root, loader: 'ts' },
    bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime', 'react-dom/server'],
    plugins: [{ name: 'host', setup(b) {
      b.onResolve({ filter: /^\.\/store$/ }, a => a.importer.includes('/monetization/') ? { path: '/monetization/store', namespace: 'host' } : null);
      b.onResolve({ filter: /^(react-native|react-native-svg|react-native-safe-area-context|expo-localization|@react-native-async-storage\/async-storage)$|\/monetization\/store$|\/account\/track$|\/native\/NativeChrome$|\/account\/api$|\/audio\/haptics$/ }, a => ({ path: a.path, namespace: 'host' }));
      b.onLoad({ filter: /.*/, namespace: 'host' }, a => ({ loader: 'js', resolveDir: path.join(root, 'src/native'), contents:
        a.path === 'react-native' ? `import {createElement,useState} from 'react';const host=tag=>({children,style,...p})=>createElement(tag,{'aria-label':p.accessibilityLabel},typeof children==='function'?children({pressed:false}):children);
          export const View=host('section'),Text=host('span'),Pressable=host('button'),TextInput=p=>createElement('input',{value:p.value,readOnly:true,'aria-label':p.accessibilityLabel}),ScrollView=host('section'),ActivityIndicator=()=>null,Modal=p=>p.visible?createElement('aside',{},p.children):null;
          export const StyleSheet={create:s=>s,absoluteFill:{}},Platform={OS:'ios'},AppState={addEventListener:()=>({remove(){}})},Animated={createAnimatedComponent:c=>c};`
        : a.path === 'react-native-svg' ? `const n=()=>null;export default n;export const Circle=n,Path=n,Text=n;`
        : a.path === 'react-native-safe-area-context' ? `import {createElement} from 'react';export const SafeAreaView=p=>createElement('section',{},p.children);`
        : a.path === 'expo-localization' ? `export const getLocales=()=>[{languageTag:'en-US',languageCode:'en',regionCode:'US'}];export const getCalendars=()=>[{timeZone:'America/New_York'}];`
        : a.path === '@react-native-async-storage/async-storage' ? `export default {getItem:async()=>null,setItem:async()=>{}};`
        : a.path.endsWith('/monetization/store') ? `export const useMonetization=()=>__ctx.money;export const trackEntryView=()=>{};export const trackSheetView=()=>{};export const purchaseRemoveAds=async()=>'purchased';export const restoreRemoveAds=async()=>false;export const setPopupOpen=()=>{};`
        : a.path.endsWith('/account/track') ? `export const trackEngagement=()=>{};`
        : a.path.endsWith('/account/api') ? `export class ApiError extends Error{};`
        : a.path.endsWith('/audio/haptics') ? `export const haptic=()=>{};`
        : `import {createElement} from 'react';import {Text} from '../i18n/ui';export const NativeButton=p=>createElement('button',{},createElement(Text,{},p.children));export const nativeColors={paper:'#fff',edge:'#000',line:'#ccc'};` }));
    } }],
  });
  const ctx = { money: {} }, sandbox = { module: { exports: {} }, require, console, setTimeout, clearTimeout, Intl, __ctx: ctx, process: { env: {} }, __DEV__: false };
  vm.runInNewContext(built.outputFiles[0].text, sandbox);
  const f = sandbox.module.exports, h = f.createElement, noop = () => {};
  const offer = { displayPrice: '$4.99', priceMicros: 4990000, currency: 'USD' };
  const base = { ready: true, config: {}, storefront: 'USA', arm: 'A', adFree: false, offer, offerVisible: true, showAdsGroup: true };
  const accent = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const shots = [];
  for (const language of ['en', 'vi']) {
    f.chooseLanguage(language);
    for (const money of [base, { ...base, adFree: true, offerVisible: false }]) {
      ctx.money = money;
      shots.push([language, 'sheet', f.renderToStaticMarkup(h(f.RemoveAdsSheet, { visible: true, onClose: noop }))]);
      shots.push([language, 'ads-group', f.renderToStaticMarkup(h(f.AdsSettingsGroup, { groupStyle: {} }))]);
      shots.push([language, 'no-ads', f.renderToStaticMarkup(h(f.NoAdsButton))]);
    }
    shots.push([language, 'rename-form', f.renderToStaticMarkup(h(f.AccountNameForm, { name: 'Jake', onRename: async () => {}, onClose: noop, onSaved: noop }))]);
    shots.push([language, 'rename-link', f.renderToStaticMarkup(h(f.AccountNameLink, { availableAt: null, onOpen: noop }))]);
    shots.push([language, 'rename-wait', f.renderToStaticMarkup(h(f.AccountNameLink, { availableAt: Date.now() + 86400000, onOpen: noop }))]);
  }
  const text = html => (html.replace(/<[^>]+>/g, ' ') + ' ' + [...html.matchAll(/aria-label="([^"]*)"/g)].map(m => m[1]).join(' '));
  const leftovers = shots.filter(([l, , html]) => l === 'en' && accent.test(text(html))).map(([, s, html]) => [s, text(html).replace(/\s+/g, ' ')]);
  assert.deepEqual(leftovers, [], 'English screens still contain Vietnamese');
  const all = l => shots.filter(s => s[0] === l).map(s => s[2]).join(' ').replace(/&#x27;/g, "'");
  for (const copy of ['No ads', 'Remove ads', 'Math Crunch is made by one indie developer. Your support keeps it going 🥹', 'No more ads before your next game', 'Pay once, keep it for good', 'Scores and leaderboards stay the same for everyone', 'Remove ads · $4.99', 'Restore purchase', 'One-time purchase tied to your Apple Account. Charged by Apple.', 'Ads removed', "Thank you for supporting an indie developer 🥹 You won't see ads on this Apple Account again.", 'ADS', 'Thanks for your support', 'One-time purchase · $4.99', 'Change name', 'New display name', 'Save name', 'Change again from'])
    assert(all('en').includes(copy), 'EN copy from mockup: ' + copy);
  for (const copy of ['Bỏ quảng cáo', 'Nhẩm Nhanh do một người làm. Bạn ủng hộ để game tiếp tục 🥹', 'Khôi phục giao dịch', 'Đã bỏ quảng cáo', 'QUẢNG CÁO', 'Đổi tên'])
    assert(all('vi').includes(copy), 'VI copy: ' + copy);
  ctx.money = { ...base, offerVisible: false, showAdsGroup: false, arm: 'off', storefront: 'VNM' };
  assert.equal(f.renderToStaticMarkup(h(f.AdsSettingsGroup, { groupStyle: {} })) + f.renderToStaticMarkup(h(f.NoAdsButton)), '', 'App Store VN: không có gì');
  console.log(`PASS: ${shots.length} lượt dựng màn mới 1.0.3 (bảng mua/đã mua, nút No ads, nhóm ADS, đổi tên) không còn chữ Việt ở bản tiếng Anh; chữ khớp mẫu UI; VN không hiện.`);
})().catch(e => { console.error(e); process.exit(1); });
