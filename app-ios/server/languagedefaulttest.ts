import assert from 'node:assert/strict';
import {decideStartupLanguage, guessLanguage, inVietnam, parseSaved, type SavedLanguage} from '../src/i18n/defaultLanguage';
import {adsCountryOn} from '../src/monetization/rules';
import {OFF, type AppConfig} from '../src/monetization/config';
import {normalizeStorefront} from '../src/monetization/storefrontCode';

// Bảng tổ hợp (PROMPT Việc 1, spec 2.1b). Ưu tiên số 1: người Mỹ không bị ra tiếng Việt.
const us: AppConfig = {...OFF, version: 1, ads: {...OFF.ads, enabled: true, countries: ['USA']}, iap: {enabled: true, countries: ['USA']}, att: {enabled: true}};
type Row = {name: string; lang: string | null; region: string | null; store: string | null; tz: string; saved: SavedLanguage | null; account?: 'vi' | 'en' | null; want: 'vi' | 'en'; money?: boolean};
const rows: Row[] = [
  {name: 'en-US / US / USA / New_York mới cài', lang: 'en', region: 'US', store: 'USA', tz: 'America/New_York', saved: null, want: 'en', money: true},
  {name: 'en-US / US / USA / Ho_Chi_Minh (Mỹ đang ở VN)', lang: 'en', region: 'US', store: 'USA', tz: 'Asia/Ho_Chi_Minh', saved: null, want: 'en', money: false},
  {name: 'vi-VN mới cài', lang: 'vi', region: 'VN', store: 'VNM', tz: 'Asia/Ho_Chi_Minh', saved: null, want: 'vi', money: false},
  {name: 'en-VN / VN (người Việt để máy tiếng Anh)', lang: 'en', region: 'VN', store: null, tz: 'Asia/Ho_Chi_Minh', saved: null, want: 'vi', money: false},
  {name: 'en-US + vi là ngôn ngữ phụ (chỉ xét ngôn ngữ đầu)', lang: 'en', region: 'US', store: 'USA', tz: 'America/Chicago', saved: null, want: 'en', money: true},
  {name: 'App Store VNM, máy tiếng Anh vùng US', lang: 'en', region: 'US', store: 'VNM', tz: 'America/Los_Angeles', saved: null, want: 'vi', money: false},
  {name: 'App Store chưa đọc được (quá 300 ms), máy Mỹ', lang: 'en', region: 'US', store: null, tz: 'America/New_York', saved: null, want: 'en', money: false},
  {name: 'Mexico / Đức → tiếng Anh', lang: 'de', region: 'DE', store: 'DEU', tz: 'Europe/Berlin', saved: null, want: 'en', money: false},
  {name: 'người 1.0.2 lưu vi không nhãn + máy Mỹ → en', lang: 'en', region: 'US', store: 'USA', tz: 'America/New_York', saved: {choice: 'vi'}, want: 'en', money: true},
  {name: 'người 1.0.2 lưu vi không nhãn + máy vi → giữ vi', lang: 'vi', region: 'VN', store: 'VNM', tz: 'Asia/Ho_Chi_Minh', saved: {choice: 'vi'}, want: 'vi'},
  {name: 'người 1.0.2 lưu vi không nhãn + vùng VN máy en → giữ vi', lang: 'en', region: 'VN', store: 'USA', tz: 'Asia/Ho_Chi_Minh', saved: {choice: 'vi', pending: false}, want: 'vi'},
  {name: 'người 1.0.2 đã chọn en → giữ en', lang: 'vi', region: 'VN', store: 'VNM', tz: 'Asia/Ho_Chi_Minh', saved: {choice: 'en'}, want: 'en'},
  {name: 'tự chọn vi (manual) trên máy Mỹ → giữ vi', lang: 'en', region: 'US', store: 'USA', tz: 'America/New_York', saved: {choice: 'vi', source: 'manual'}, want: 'vi'},
  {name: 'tự đoán en trước đó, đi du lịch VN → không đổi', lang: 'en', region: 'US', store: 'USA', tz: 'Asia/Ho_Chi_Minh', saved: {choice: 'en', source: 'auto', storeKnown: true}, want: 'en'},
  {name: 'tài khoản có vi trên server thắng máy Mỹ', lang: 'en', region: 'US', store: 'USA', tz: 'America/New_York', saved: null, account: 'vi', want: 'vi'},
  {name: 'tài khoản mới (server trả null) → theo máy', lang: 'en', region: 'US', store: 'USA', tz: 'America/New_York', saved: null, account: null, want: 'en'},
];
for (const r of rows) {
  const decision = decideStartupLanguage(r.saved, {deviceLang: r.lang, regionCode: r.region, storefront: r.store});
  const final = r.account ?? decision.language;
  assert.equal(final, r.want, r.name);
  if (r.money !== undefined) assert.equal(adsCountryOn(us, {platform: 'ios', storefront: r.store, tz: r.tz, regionCode: r.region}), r.money, 'money: ' + r.name);
}
// Múi giờ không bao giờ dùng để chọn ngôn ngữ.
assert.equal(guessLanguage({deviceLang: 'en', regionCode: 'US', storefront: 'USA'}).language, 'en');
assert.equal(inVietnam('Asia/Saigon', 'US'), true);
assert.equal(inVietnam('America/New_York', 'VN'), true);
// Đoán lại một lần khi lần đầu chưa đọc được App Store.
const first = decideStartupLanguage(null, {deviceLang: 'en', regionCode: 'US', storefront: null});
assert.equal(first.language, 'en'); assert.equal(first.save?.storeKnown, false);
const second = decideStartupLanguage(first.save, {deviceLang: 'en', regionCode: 'US', storefront: 'VNM'});
assert.equal(second.language, 'vi', 'Lần sau đọc được App Store VN → đoán lại một lần'); assert.equal(second.save?.storeKnown, true);
assert.equal(decideStartupLanguage(second.save, {deviceLang: 'en', regionCode: 'US', storefront: 'USA'}).language, 'vi', 'Chỉ đoán lại một lần');
// Người chơi tự chọn: không bao giờ đoán lại.
assert.equal(decideStartupLanguage({choice: 'en', source: 'manual'}, {deviceLang: 'vi', regionCode: 'VN', storefront: 'VNM'}).save, null);
// Đọc mọi dạng đã lưu: chuỗi cũ, JSON 1.0.2 {choice,pending}, JSON mới.
assert.deepEqual(parseSaved('vi'), {choice: 'vi'});
assert.deepEqual(parseSaved('auto'), {choice: 'vi'});
assert.deepEqual(parseSaved('{"choice":"vi","pending":false}'), {choice: 'vi', pending: false});
assert.deepEqual(parseSaved('{"choice":"en","pending":false,"source":"manual"}'), {choice: 'en', pending: false, source: 'manual'});
assert.equal(parseSaved('{bad'), null); assert.equal(parseSaved(null), null);
// App Store: mã 2 chữ quy về 3 chữ.
assert.equal(normalizeStorefront('US'), 'USA'); assert.equal(normalizeStorefront('vnm'), 'VNM'); assert.equal(normalizeStorefront(''), null);
console.log(`PASS: ${rows.length} tổ hợp máy/App Store/múi giờ/đã lưu/tài khoản → ngôn ngữ + chặn kiếm tiền; đoán lại một lần; người 1.0.2.`);
