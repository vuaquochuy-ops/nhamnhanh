import assert from 'node:assert/strict';
import {clampPregame, configUrl, effectiveConfig, FLOOR, LIGHT, OFF, parseAppConfig, STALE_ADS_MS} from '../src/monetization/config';
import {adsCountryOn, armFor, bucketOf, canMeetAds, freshCounters, iapOfferOn, onAdShown, onGameCompleted, pregameDecision, shouldPreload, type Counters} from '../src/monetization/rules';

// Cấu hình (spec 2.3): file production lúc lên Store.
const prod = parseAppConfig({version: 1, ads: {enabled: false, countries: ['USA'], controlPercent: 30, pregame: {minGamesSinceAd: 3, minPlaySecondsSinceAd: 180, minClockSecondsSinceAd: 120, maxPerDay: 8}}, iap: {enabled: false, countries: ['USA']}, att: {enabled: true}})!;
assert.equal(prod.ads.enabled, false); assert.deepEqual(prod.ads.pregame, LIGHT); assert.equal(prod.iap.enabled, false);
assert.equal(parseAppConfig({}), null, 'File sai → giữ bản cũ'); assert.equal(parseAppConfig({version: 0}), null); assert.equal(parseAppConfig(null), null);
// Kẹp mức sàn: file không nới hơn ≥1 ván, ≥60 s chơi, ≥60 s đồng hồ, ≤20/ngày.
assert.deepEqual(clampPregame({minGamesSinceAd: 0, minPlaySecondsSinceAd: 5, minClockSecondsSinceAd: 0, maxPerDay: 999}), FLOOR);
assert.deepEqual(parseAppConfig({version: 2, ads: {pregame: {minGamesSinceAd: -3, maxPerDay: 50}}})!.ads.pregame, {...LIGHT, minGamesSinceAd: 1, maxPerDay: 20});
assert.deepEqual(parseAppConfig({version: 3, ads: {countries: ['USA', 'us', 'VNM', 7]}})!.ads.countries, ['USA', 'VNM']);
// Chưa từng đọc được → tắt hết; bản lưu quá 7 ngày → tắt quảng cáo.
const on = parseAppConfig({version: 4, ads: {enabled: true, countries: ['USA']}, iap: {enabled: true, countries: ['USA']}, att: {enabled: true}})!;
assert.equal(effectiveConfig(null, 1).ads.enabled, false); assert.equal(effectiveConfig(null, 1).iap.enabled, false);
assert.equal(effectiveConfig({config: on, fetchedAt: 0}, STALE_ADS_MS - 1).ads.enabled, true);
assert.equal(effectiveConfig({config: on, fetchedAt: 0}, STALE_ADS_MS + 1).ads.enabled, false);
assert.match(configUrl('https://staging.nhamnhanh.com/', 900000), /^https:\/\/staging\.nhamnhanh\.com\/app-config\.json\?t=1$/);

// Cổng nước (2.3b): iOS + cờ + nước trong danh sách + không ở VN.
const usPlace = {platform: 'ios', storefront: 'USA', tz: 'America/New_York', regionCode: 'US'};
assert.equal(adsCountryOn(on, usPlace), true);
assert.equal(adsCountryOn(on, {...usPlace, platform: 'android'}), false, 'Android luôn tắt');
assert.equal(adsCountryOn(on, {...usPlace, platform: 'web'}), false, 'Web luôn tắt');
assert.equal(adsCountryOn(on, {...usPlace, storefront: 'VNM'}), false, 'App Store VN tắt');
assert.equal(adsCountryOn(on, {...usPlace, storefront: null}), false, 'Không rõ nước tắt');
assert.equal(adsCountryOn(on, {...usPlace, tz: 'Asia/Ho_Chi_Minh'}), false, 'Múi giờ VN chặn');
assert.equal(adsCountryOn(on, {...usPlace, regionCode: 'VN'}), false, 'Vùng VN chặn');
assert.equal(adsCountryOn(prod, usPlace), false, 'ads.enabled=false lúc lên Store');
assert.equal(iapOfferOn({...on, iap: {...on.iap, enabled: false}}, usPlace), false, 'Gói cần iap.enabled');
assert.equal(iapOfferOn({...on, ads: {...on.ads, enabled: false}}, usPlace), false, 'Gói cần cả ads.enabled');
assert.equal(iapOfferOn(on, usPlace), true);

// Nhóm A/C: băm cố định, ~30% C.
const ids = Array.from({length: 20000}, (_, i) => (BigInt(i) * 0x9e3779b97f4a7c15n).toString(16).padStart(32, '0').slice(-32));
const c = ids.filter(id => armFor(bucketOf(id), 30) === 'C').length / ids.length;
assert(c > 0.28 && c < 0.32, 'Tỷ lệ C ≈ 30%: ' + c);
assert.equal(armFor(bucketOf(ids[5]), 30), armFor(bucketOf(ids[5]), 30), 'Cùng mã cùng nhóm');
assert.equal(armFor(0, 0), 'A'); assert.equal(armFor(99, 100), 'C');

// Luật thời điểm (2.4, mức Nhẹ).
const T0 = Date.UTC(2026, 11, 1, 15);
const played = (c0: Counters, n: number, ms = 70_000) => { let x = c0; for (let i = 0; i < n; i++) x = onGameCompleted(x, ms); return x; };
const base = {cfg: on, arm: 'A' as const, adFree: false, loaded: true, blocked: false};
let k: Counters = {...freshCounters(T0), opens: 1};
k = played(k, 6);
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 6}), {show: false, reason: 'first_open'}, 'Lần mở đầu chơi 6 ván: không quảng cáo');
assert.equal(canMeetAds(k), false, 'Lần mở đầu: chưa hiện nút No ads/ATT');
k = {...k, opens: 2};
assert.equal(canMeetAds(k), true);
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 0}), {show: false, reason: 'first_game_of_open'}, 'Ván đầu mỗi lần mở');
assert.deepEqual(pregameDecision({...base, counters: {...k, gamesLifetime: 4}, now: T0, startsThisOpen: 3}), {show: false, reason: 'early_games'}, '< 5 ván');
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 1}), {show: true}, '6 ván, 7 phút chơi, chưa có quảng cáo: hiện');
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 1, arm: 'C'}), {show: false, reason: 'arm_c'});
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 1, adFree: true}), {show: false, reason: 'ad_free'});
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 1, loaded: false}), {show: false, reason: 'not_loaded'}, 'Chưa tải sẵn thì vào ván luôn');
assert.deepEqual(pregameDecision({...base, counters: k, now: T0, startsThisOpen: 1, blocked: true}), {show: false, reason: 'blocked_screen'});
// Sau một quảng cáo: cần ≥3 ván, ≥180 s chơi, ≥120 s đồng hồ.
let after = onAdShown(k, T0);
after = played(after, 2);
assert.deepEqual(pregameDecision({...base, counters: after, now: T0 + 600_000, startsThisOpen: 5}), {show: false, reason: 'games_gap'});
after = played(after, 1, 20_000);
assert.deepEqual(pregameDecision({...base, counters: after, now: T0 + 600_000, startsThisOpen: 5}), {show: false, reason: 'play_time'}, '3 ván nhưng 160 s chơi');
after = played(after, 1, 30_000);
assert.deepEqual(pregameDecision({...base, counters: after, now: T0 + 100_000, startsThisOpen: 5}), {show: false, reason: 'clock'}, '< 120 s đồng hồ');
assert.deepEqual(pregameDecision({...base, counters: after, now: T0 + 130_000, startsThisOpen: 5}), {show: true});
// Trần ngày (giờ máy), về 0 sang ngày mới.
let day = k; for (let i = 0; i < 8; i++) day = played(onAdShown(day, T0 + i * 1000), 3);
assert.equal(day.adsToday, 8);
assert.deepEqual(pregameDecision({...base, counters: day, now: T0 + 3600_000, startsThisOpen: 9}), {show: false, reason: 'daily_cap'});
assert.deepEqual(pregameDecision({...base, counters: day, now: T0 + 86400_000, startsThisOpen: 9}), {show: true}, 'Ngày mới');
// Đổi file sang mức Vừa → nhịp đổi theo, không cần build mới.
const medium = parseAppConfig({version: 5, ads: {enabled: true, countries: ['USA'], pregame: {minGamesSinceAd: 2, minPlaySecondsSinceAd: 120, minClockSecondsSinceAd: 90, maxPerDay: 12}}})!;
const two = played(onAdShown(k, T0), 2, 61_000);
assert.equal(pregameDecision({...base, cfg: on, counters: two, now: T0 + 95_000, startsThisOpen: 5}).show, false);
assert.equal(pregameDecision({...base, cfg: medium, counters: two, now: T0 + 95_000, startsThisOpen: 5}).show, true);
// Ván bỏ dở không gọi onGameCompleted; thời gian chơi kẹp 0..30 phút.
assert.equal(onGameCompleted(k, -5).playMsSinceAd, k.playMsSinceAd);
assert.equal(onGameCompleted(freshCounters(T0), 99 * 60_000).playMsSinceAd, 30 * 60_000);
// Tải ngầm khi gần đủ.
assert.equal(shouldPreload({...freshCounters(T0), opens: 2, gamesLifetime: 4, gamesSinceAd: 2}, on), true);
assert.equal(shouldPreload({...freshCounters(T0), opens: 1, gamesLifetime: 40, gamesSinceAd: 40}, on), false, 'Lần mở đầu không tải');
// AppsFlyer: thiếu khối = tắt; bật chỉ khi iOS + nước trong danh sách + không ở VN.
import('../src/monetization/rules').then(({appsFlyerOn}) => {
  assert.deepEqual(prod.appsflyer, {enabled: false, countries: []});
  const af = parseAppConfig({version: 9, appsflyer: {enabled: true, countries: ['USA']}})!;
  assert.equal(af.ads.enabled, false);
  assert.equal(appsFlyerOn(af, usPlace), true);
  assert.equal(appsFlyerOn(af, {...usPlace, storefront: 'VNM'}), false);
  assert.equal(appsFlyerOn(af, {...usPlace, tz: 'Asia/Ho_Chi_Minh'}), false);
  assert.equal(appsFlyerOn(af, {...usPlace, platform: 'android'}), false);
  assert.equal(appsFlyerOn(prod, usPlace), false);
});
// Công tắc chặn Việt Nam: mặc định chặn; chỉ tắt khi file ghi vietnamBlock:false (kèm VNM trong countries).
{
  const vnPlace = {platform: 'ios', storefront: 'VNM', tz: 'Asia/Ho_Chi_Minh', regionCode: 'VN'};
  const vnOn = parseAppConfig({version: 10, ads: {enabled: true, countries: ['USA', 'VNM']}, iap: {enabled: true, countries: ['USA', 'VNM']}})!;
  assert.equal(vnOn.vietnamBlock, true, 'Thiếu công tắc = chặn');
  assert.equal(adsCountryOn(vnOn, vnPlace), false, 'Có VNM nhưng còn chặn cứng: vẫn tắt');
  const vnOpen = parseAppConfig({version: 11, vietnamBlock: false, ads: {enabled: true, countries: ['USA', 'VNM']}, iap: {enabled: true, countries: ['USA', 'VNM']}})!;
  assert.equal(adsCountryOn(vnOpen, vnPlace), true, 'Tắt chặn + VNM: bật ở Việt Nam');
  assert.equal(iapOfferOn(vnOpen, vnPlace), true);
  assert.equal(adsCountryOn(vnOpen, {...vnPlace, storefront: 'USA'}), true, 'Apple ID Mỹ ở VN: bật khi tắt chặn');
  assert.equal(adsCountryOn(parseAppConfig({version: 12, vietnamBlock: 'no', ads: {enabled: true, countries: ['VNM']}})!, vnPlace), false, 'Giá trị lạ = chặn');
}
console.log('PASS: cấu hình (kẹp sàn, 7 ngày, chưa đọc được), cổng nước/VN/Android/web, nhóm 30/70, luật thời điểm Nhẹ/Vừa, trần ngày, tải ngầm.');
