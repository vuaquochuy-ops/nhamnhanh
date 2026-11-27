// Chạy module thật src/monetization/store.ts với SDK giả: VN/không rõ nước không chạm SDK quảng cáo,
// mua/khôi phục/thu hồi, ATT một lần, quảng cáo chỉ ở điểm bắt đầu ván, về Home không có quảng cáo.
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const esbuild = require('esbuild');

(async () => {
  const root = path.join(__dirname, '..');
  const built = await esbuild.build({
    entryPoints: [path.join(root, 'src/monetization/store.ts')], bundle: true, write: false, platform: 'node', format: 'cjs',
    plugins: [{ name: 'fake', setup(b) {
      // App iOS dùng device.native.ts (expo-localization); web device.ts đọc trình duyệt.
      b.onResolve({ filter: /^\.\/device$/ }, () => ({ path: path.join(root, 'src/monetization/device.native.ts') }));
      b.onResolve({ filter: /^(react|react-native|@react-native-async-storage\/async-storage|expo-localization)$|\/native$|\/storefront$|\/account\/track$|\/account\/analyticsConsent$|\/account\/accountPrompt$|\/i18n\/store$|\/appsflyer$/ }, a => ({ path: a.path, namespace: 'fake' }));
      b.onLoad({ filter: /.*/, namespace: 'fake' }, a => ({ loader: 'js', contents: a.path === 'react' ? 'export const useSyncExternalStore=(s,g)=>g();'
        : a.path === 'react-native' ? "export const Platform={OS:'ios'};export const AppState={addEventListener:(t,fn)=>{__ctx.appState=fn;return{remove(){}};}};"
        : a.path === '@react-native-async-storage/async-storage' ? 'export default {getItem:async k=>__ctx.storage.has(k)?__ctx.storage.get(k):null,setItem:async(k,v)=>{__ctx.storage.set(k,v)},multiGet:async ks=>ks.map(k=>[k,__ctx.storage.get(k)??null])};'
        : a.path === 'expo-localization' ? 'export const getLocales=()=>[__ctx.locale];export const getCalendars=()=>[{timeZone:__ctx.tz}];'
        : a.path.endsWith('/storefront') ? 'export const readStorefront=async()=>__ctx.storefront;'
        : a.path.endsWith('/account/track') ? "export const trackEngagement=(type,mode,data)=>__ctx.events.push([type,data]);export const visitorId=async()=>__ctx.visitor;"
        : a.path.endsWith('/account/analyticsConsent') ? 'export const analyticsAllowed=()=>__ctx.consent!==false;export const subscribeAnalyticsConsent=fn=>{__ctx.consentFn=fn;return()=>{};};'
        : a.path.endsWith('/appsflyer') ? "export const startAppsFlyer=async()=>{__ctx.af.push(['start']);return true;};export const stopAppsFlyer=async()=>{__ctx.af.push(['stop']);};export const logAppsFlyer=async(n,v)=>{__ctx.af.push(['log',n,v??null]);};"
        : a.path.endsWith('/i18n/store') ? 'export const legacyInstall=Promise.resolve(!!__ctx.legacy);'
        : a.path.endsWith('/account/accountPrompt') ? 'export const soloLifetimeCount=async()=>__ctx.lifetime;'
        : `export const nativeMonetization=true;const S=()=>__ctx.sdk;
          export const initAds=async()=>{S().calls.push('initAds');return true;};
          export const loadInterstitial=()=>{S().calls.push('load');S().loaded=true;};
          export const interstitialReady=()=>S().loaded;
          export const showInterstitial=async()=>{S().calls.push('show');S().loaded=false;return 7000;};
          export const attStatus=async()=>{S().calls.push('attStatus');return 'not_determined';};
          export const requestAtt=async()=>{S().calls.push('requestAtt');return 'denied';};
          export const iapConnect=async()=>{S().calls.push('iapConnect');return true;};
          export const fetchOffer=async()=>{S().calls.push('fetchOffer');return {displayPrice:'$4.99',priceMicros:4990000,currency:'USD'};};
          export const readEntitlement=async()=>{S().calls.push('entitlement');return S().owned;};
          export const buyRemoveAds=async()=>{S().calls.push('buy');S().owned=S().buyResult==='purchased';return S().buyResult;};
          export const restoreRemoveAds=async()=>{S().calls.push('restore');return S().owned;};` }));
    } }],
  });
  const tick = () => new Promise(r => setTimeout(r, 0));
  async function boot({ storefront = 'USA', tz = 'America/New_York', region = 'US', storage = new Map(), lifetime = 0, config, visitor = '0'.repeat(32), owned = false, legacy = false }) {
    const ctx = { af: [], legacy, storage, storefront, tz, locale: { languageCode: 'en', regionCode: region }, events: [], visitor, lifetime, sdk: { calls: [], loaded: false, owned, buyResult: 'purchased' } };
    const sandbox = { module: { exports: {} }, __ctx: ctx, console, setTimeout, clearTimeout, AbortController, Intl, Date, process: { env: { EXPO_PUBLIC_SITE_URL: 'https://staging.nhamnhanh.com' } },
      fetch: async url => { ctx.fetched = url; return config === null ? { ok: false } : { ok: true, json: async () => config }; } };
    vm.runInNewContext(built.outputFiles[0].text, sandbox);
    const m = sandbox.module.exports; await m.initMonetization(); await tick(); await tick();
    return { m, ctx, state: () => JSON.parse(JSON.stringify(m.monetizationState())), events: t => ctx.events.filter(e => e[0] === t).map(e => JSON.parse(JSON.stringify(e[1]))) };
  }
  const live = { version: 7, ads: { enabled: true, countries: ['USA'], controlPercent: 30, pregame: { minGamesSinceAd: 3, minPlaySecondsSinceAd: 180, minClockSecondsSinceAd: 120, maxPerDay: 8 } }, iap: { enabled: true, countries: ['USA'] }, att: { enabled: true } };
  // Nhóm A: mã khách có bucket ≥ 30.
  let visitorA = null; for (let i = 0; !visitorA; i++) { const id = i.toString(16).padStart(32, 'a'); let h = 0x811c9dc5; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } if (h % 100 >= 30) visitorA = id; }

  // 0) Mã khách/hàng đợi do chính lần mở này tạo không làm app tưởng đã dùng trước (lỗi thấy trên simulator 26/11).
  const fresh = await boot({ storage: new Map([['visitor:v1', 'f'.repeat(32)], ['tracking:queue:v2', '[]'], ['language:choice:v1', '{"choice":"en","pending":false,"source":"auto"}']]), config: live, visitor: visitorA, lifetime: 0 });
  for (let i = 0; i < 6; i++) fresh.m.noteSoloCompleted(70_000);
  assert.equal(fresh.state().offerVisible, false, 'Cài mới: lần mở đầu không có nút No ads');
  // Người cập nhật từ 1.0.2 (ngôn ngữ đã lưu không nhãn hoặc có lịch sử ván): lần mở 1.0.3 đầu không phải lần mở đầu.
  const upgrader = await boot({ storage: new Map(), config: live, visitor: visitorA, lifetime: 7, legacy: true });
  assert.equal(upgrader.state().offerVisible, true, 'Người 1.0.2 đã chơi ≥5 ván: thấy nút ngay ở 1.0.3');
  // 1) Mỹ, lần mở đầu, chơi 6 ván: không quảng cáo, không ATT, không nút.
  const storage = new Map();
  let a = await boot({ storage, config: live, visitor: visitorA });
  assert.equal(a.state().arm, 'A'); assert.equal(a.state().offerVisible, false, 'Lần mở đầu: không nút No ads');
  assert.equal(a.state().showAdsGroup, true, 'Dòng Remove ads trong Tài khoản luôn có ở Mỹ (lối phụ + khôi phục)');
  for (let i = 0; i < 6; i++) { await a.m.pregameAd('sprint', i ? 'pregame_retry' : 'pregame_home'); a.m.noteSoloCompleted(70_000); }
  await a.m.maybeAskAtt();
  assert(!a.ctx.sdk.calls.includes('show') && !a.ctx.sdk.calls.includes('requestAtt'), 'Lần mở đầu: không quảng cáo, không ATT');
  assert.deepEqual(a.events('ad_skipped_by_rule').map(e => e.adSkip), ['first_open', 'first_open', 'first_open', 'first_open', 'first_open', 'first_open']);
  assert(!a.ctx.sdk.calls.includes('initAds'), 'Không khởi tạo SDK quảng cáo trước khi có thể gặp quảng cáo');
  // 2) Mở lại: ATT ở Home một lần → tải quảng cáo; ván đầu không quảng cáo; ván sau có; về Home không có.
  a = await boot({ storage, config: live, visitor: visitorA });
  assert.equal(a.state().offerVisible, true, 'Từ lần mở thứ hai, đủ 5 ván: hiện nút No ads');
  await a.m.maybeAskAtt(); await a.m.maybeAskAtt(); await tick();
  assert.equal(a.ctx.sdk.calls.filter(c => c === 'requestAtt').length, 1, 'ATT một lần');
  assert(a.ctx.sdk.calls.indexOf('requestAtt') < a.ctx.sdk.calls.indexOf('initAds'), 'ATT trước khi khởi tạo/tải quảng cáo đầu tiên');
  assert.deepEqual(a.events('att_result'), [{ att: 'denied' }]);
  await a.m.pregameAd('sprint', 'pregame_home');
  assert(!a.ctx.sdk.calls.includes('show'), 'Ván đầu của lần mở không có quảng cáo');
  a.m.noteSoloCompleted(70_000);
  await a.m.pregameAd('sprint', 'pregame_retry');
  assert.equal(a.ctx.sdk.calls.filter(c => c === 'show').length, 1, 'Play again sau khi đủ nhịp: có quảng cáo');
  assert.equal(a.events('ad_show')[0].adPlacement, 'pregame_retry'); assert.deepEqual(a.events('ad_close'), [{ adFormat: 'interstitial', viewMs: 7000 }]);
  a.m.noteSoloCompleted(70_000);
  await a.m.pregameAd('sprint', 'pregame_retry');
  assert.equal(a.ctx.sdk.calls.filter(c => c === 'show').length, 1, 'Chưa đủ 3 ván sau quảng cáo');
  await a.m.pregameAd('blitz', null);
  assert.equal(a.events('ad_skipped_by_rule').at(-1).adSkip, 'blocked_screen', 'Lối khác (link/Luyện tập/thách đấu) bị chặn');
  // Về Home/BXH/Tài khoản không gọi pregameAd nên không thể có quảng cáo (điểm gọi duy nhất).
  // 3) Mua gói → hết quảng cáo, nút biến mất; thu hồi (hoàn tiền) → có lại.
  assert.equal(await a.m.purchaseRemoveAds(), 'purchased');
  assert.equal(a.state().adFree, true); assert.equal(a.state().offerVisible, false); assert.equal(a.state().showAdsGroup, true, 'Người đã mua luôn thấy Ads removed');
  assert.deepEqual(a.events('iap_result').at(-1), { iapResult: 'purchased', priceMicros: 4990000, currency: 'USD' });
  for (let i = 0; i < 5; i++) a.m.noteSoloCompleted(90_000);
  await a.m.pregameAd('sprint', 'pregame_retry');
  assert.equal(a.events('ad_skipped_by_rule').at(-1).adSkip, 'ad_free');
  a.ctx.sdk.owned = false; a.ctx.appState('active'); await tick(); await tick(); await tick();
  assert.equal(a.state().adFree, false, 'Thu hồi giao dịch → mất quyền');
  // Khôi phục không thấy gói / hủy mua.
  assert.equal(await a.m.restoreRemoveAds(), false); assert.equal(a.events('iap_result').at(-1).iapResult, 'not_found');
  a.ctx.sdk.buyResult = 'cancelled'; assert.equal(await a.m.purchaseRemoveAds(), 'cancelled'); assert.equal(a.state().adFree, false);
  // Người đã mua thấy "Ads removed" kể cả khi cờ tắt.
  const paidOff = await boot({ storage: new Map(storage), config: { ...live, ads: { ...live.ads, enabled: false } }, visitor: visitorA, owned: true });
  assert.equal(paidOff.state().showAdsGroup, true); assert.equal(paidOff.state().offerVisible, false);

  // 4) App Store Việt Nam: không SDK quảng cáo, không ATT, không lấy sản phẩm, không nút.
  const vn = await boot({ storefront: 'VNM', tz: 'Asia/Ho_Chi_Minh', region: 'VN', storage: new Map([['monetization:counters:v1', JSON.stringify({ opens: 5, gamesLifetime: 40, gamesSinceAd: 40, playMsSinceAd: 9e6, firstOpenAt: 0, lastAdAt: 0, day: '', adsToday: 0, attAsked: false })]]), config: live, visitor: visitorA });
  for (let i = 0; i < 4; i++) { await vn.m.pregameAd('sprint', 'pregame_retry'); vn.m.noteSoloCompleted(90_000); }
  await vn.m.maybeAskAtt();
  assert.deepEqual(vn.ctx.sdk.calls.filter(c => !['iapConnect', 'entitlement'].includes(c)), [], 'VN: chỉ đọc quyền đã mua, không gọi SDK quảng cáo/ATT/sản phẩm');
  assert.equal(vn.state().arm, 'off'); assert.equal(vn.state().showAdsGroup, false); assert.equal(vn.events('ad_skipped_by_rule').length, 0);
  // 5) Không rõ nước / Apple ID Mỹ ở VN / file chưa từng đọc được / nhóm C: không quảng cáo, không gói.
  for (const [name, opts] of [['unknown', { storefront: null }], ['us-in-vn', { tz: 'Asia/Saigon' }], ['no-config', { config: null }]]) {
    // Chưa từng đọc được file = không có bản lưu cấu hình trên máy.
    const st = new Map(storage); if (name === 'no-config') st.delete('monetization:config:v1');
    const x = await boot({ storage: st, config: live, visitor: visitorA, ...opts });
    for (let i = 0; i < 3; i++) { await x.m.pregameAd('sprint', 'pregame_retry'); x.m.noteSoloCompleted(90_000); }
    assert(!x.ctx.sdk.calls.some(c => ['initAds', 'load', 'show', 'requestAtt', 'fetchOffer'].includes(c)), name);
    assert.equal(x.state().offerVisible, false, name); assert.equal(x.state().arm, 'off', name);
  }
  let visitorC = null; for (let i = 0; !visitorC; i++) { const id = i.toString(16).padStart(32, 'c'); let h = 0x811c9dc5; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } if (h % 100 < 30) visitorC = id; }
  const armC = await boot({ storage: new Map(storage), config: live, visitor: visitorC });
  await armC.m.maybeAskAtt(); await armC.m.pregameAd('sprint', 'pregame_home'); armC.m.noteSoloCompleted(90_000); await armC.m.pregameAd('sprint', 'pregame_retry');
  assert.equal(armC.state().arm, 'C'); assert.equal(armC.state().offerVisible, false);
  assert(!armC.ctx.sdk.calls.some(c => ['initAds', 'requestAtt', 'show'].includes(c)), 'Nhóm C: không ATT, không quảng cáo');
  assert.equal(armC.events('ad_skipped_by_rule').at(-1).adSkip, 'arm_c');
  // AppsFlyer (Huy chốt 27/11): công tắc thứ ba, chỉ Mỹ, khởi động lúc mở app, 3 sự kiện, tôn trọng tắt đo số.
  assert(!a.ctx.af.some(e => e[0] === 'start'), 'Công tắc appsflyer thiếu/tắt: không khởi động (log/stop khi chưa start là no-op trong module thật)');
  const afCfg = { ...live, appsflyer: { enabled: true, countries: ['USA'] } };
  const af = await boot({ storage: new Map(), config: afCfg, visitor: visitorA, lifetime: 0 });
  assert.deepEqual(JSON.parse(JSON.stringify(af.ctx.af)), [['start']], 'Bật + App Store Mỹ: khởi động ngay lúc mở app');
  for (let i = 0; i < 5; i++) af.m.noteSoloCompleted(60_000);
  assert.deepEqual(JSON.parse(JSON.stringify(af.ctx.af.filter(e => e[0] === 'log').map(e => e[1]))), ['first_game_completed', 'game_5_completed']);
  for (let i = 0; i < 3; i++) af.m.noteSoloCompleted(60_000);
  assert.equal(af.ctx.af.filter(e => e[0] === 'log').length, 2, 'Chỉ hai mốc ván, không gửi mỗi ván');
  assert.equal(await af.m.purchaseRemoveAds(), 'purchased');
  assert.deepEqual(JSON.parse(JSON.stringify(af.ctx.af.at(-1))), ['log', 'af_purchase', { af_revenue: 4.99, af_currency: 'USD', af_content_id: 'remove_ads' }]);
  af.ctx.consent = false; af.ctx.consentFn(); assert.equal(af.ctx.af.at(-1)[0], 'stop', 'Tắt đo số → dừng AppsFlyer');
  for (const [name, opts] of [['vn', { storefront: 'VNM', tz: 'Asia/Ho_Chi_Minh', region: 'VN' }], ['us-in-vn', { tz: 'Asia/Saigon' }], ['unknown', { storefront: null }], ['off', { config: { ...afCfg, appsflyer: { enabled: false, countries: ['USA'] } } }]]) {
    const x = await boot({ storage: new Map(), config: afCfg, visitor: visitorA, ...opts });
    assert(!x.ctx.af.some(e => e[0] === 'start'), 'AppsFlyer không chạy: ' + name);
  }
  // ATT cũng hỏi khi chỉ AppsFlyer bật (quảng cáo tắt), cùng thời điểm lần mở 2 + 5 ván.
  const attSt = new Map();
  const onlyAf = { ...afCfg, ads: { ...afCfg.ads, enabled: false } };
  let o = await boot({ storage: attSt, config: onlyAf, visitor: visitorA, lifetime: 0 });
  for (let i = 0; i < 6; i++) o.m.noteSoloCompleted(60_000);
  await o.m.maybeAskAtt(); assert(!o.ctx.sdk.calls.includes('requestAtt'), 'Lần mở đầu không ATT');
  o = await boot({ storage: attSt, config: onlyAf, visitor: visitorA, lifetime: 6 });
  await o.m.maybeAskAtt(); assert(o.ctx.sdk.calls.includes('requestAtt'), 'AppsFlyer bật: ATT ở lần mở 2');
  assert(!o.ctx.sdk.calls.includes('initAds'), 'Quảng cáo tắt: không khởi tạo SDK quảng cáo');
  assert.match(a.ctx.fetched, /^https:\/\/staging\.nhamnhanh\.com\/app-config\.json\?t=\d+$/);
  console.log('PASS: store kiếm tiền với SDK giả — lần mở đầu, ATT một lần trước quảng cáo, ván đầu mỗi lần mở, nhịp, lối bị chặn, mua/thu hồi/khôi phục/hủy, VN/không rõ/Apple ID Mỹ ở VN/chưa đọc file/nhóm C không chạm SDK.');
})().catch(e => { console.error(e); process.exit(1); });
