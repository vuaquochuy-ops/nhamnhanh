import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeChoice, setTranslationLanguage, validChoice, type LanguageChoice } from './core';
import { decideStartupLanguage, guessLanguage, parseSaved, type LangSource, type SavedLanguage } from './defaultLanguage';
import { currentStorefront, deviceInfo, setLangSource, storefrontWithin } from '../monetization/context';

/**
 * Ngôn ngữ (1.0.3, spec 2.1b): người chơi tự chọn (máy hoặc tài khoản) luôn thắng; chưa ai chọn thì app tự đoán theo
 * máy (ngôn ngữ đầu/vùng/App Store) và lưu kèm nhãn "auto". Web giữ mặc định tiếng Việt như trước (ngoài phạm vi 1.0.3).
 */
const KEY = 'language:choice:v1';
const NATIVE = Platform.OS !== 'web';
const listeners = new Set<() => void>();
const signals = () => ({ ...deviceInfo(), storefront: currentStorefront() });
const firstGuess = NATIVE ? guessLanguage(signals()) : { language: 'vi' as const, source: 'default' as LangSource };
let choice: LanguageChoice = firstGuess.language, source: LangSource = firstGuess.source, storeKnown = false;
let owner: string | null = null, revision = 0, pending = false, ready = false;
/** Kết quả quyết định cho máy (khách); dùng khi tài khoản chưa từng chọn ngôn ngữ. */
let deviceChoice: { choice: LanguageChoice; source: LangSource } = { choice, source };
let snapshot: { choice: LanguageChoice; language: 'vi' | 'en'; owner: string | null; ready: boolean; revision: number; pending: boolean; source: LangSource } = { choice, language: choice, owner, ready: false, revision, pending, source };
setTranslationLanguage(choice); setLangSource(source);
const publish = () => {
  const language = choice;
  snapshot = { choice, language, owner, ready, revision, pending, source };
  setTranslationLanguage(language); setLangSource(source);
  if (Platform.OS === 'web' && typeof document !== 'undefined') { document.documentElement.lang = language; document.title = language === 'vi' ? 'Nhẩm Nhanh · Tính nhẩm mỗi ngày' : 'Nhẩm Nhanh · Daily mental math'; }
  listeners.forEach(fn => fn());
};
let saved = Promise.resolve();
const persist = () => {
  const key = owner ? `${KEY}:${owner}` : KEY;
  const value = JSON.stringify({ choice, pending, source: source === 'manual' || source === 'account' ? 'manual' : 'auto', ...(storeKnown ? { storeKnown: true } : {}) });
  saved = saved.then(() => AsyncStorage.setItem(key, value)).catch(() => {});
};
const apply = (value: { language: LanguageChoice; source: LangSource; save: SavedLanguage | null }) => {
  choice = value.language; source = value.source; if (value.save) storeKnown = !!value.save.storeKnown;
};
/** Người chơi tự chọn trong Cài đặt: nhãn "manual", không bao giờ bị đoán lại. */
export function chooseLanguage(value: LanguageChoice) {
  if (!validChoice(value)) return; revision++; choice = value; source = 'manual'; pending = !!owner;
  if (!owner) deviceChoice = { choice, source }; publish(); persist();
}
export function confirmAccountLanguage(id: string, value: LanguageChoice) { if (owner === id && choice === value && pending) { pending = false; revision++; publish(); persist(); } }
/** Ngôn ngữ đã lưu trên tài khoản (server) thắng mọi đoán; `null` = tài khoản chưa từng chọn → theo máy. */
export function bindAccountLanguage(id: string | null, remote?: LanguageChoice | null, requestRevision = revision) {
  remote = normalizeChoice(remote) ?? undefined;
  if (owner === id && remote === undefined) return;
  if (owner === id && remote != null) { if (!pending && requestRevision === revision && choice !== remote) { choice = remote; source = 'account'; revision++; publish(); persist(); } return; }
  owner = id; const epoch = ++revision;
  if (remote != null) { choice = remote; source = 'account'; } else { choice = deviceChoice.choice; source = deviceChoice.source; }
  pending = false; publish();
  void AsyncStorage.getItem(id ? `${KEY}:${id}` : KEY).then(value => {
    const stored = parseSaved(value);
    if (owner !== id || revision !== epoch) return;
    if (stored && remote != null && !stored.pending) { persist(); return; }
    if (stored?.pending && id) { choice = stored.choice; source = 'manual'; pending = true; publish(); persist(); return; }
    if (stored && remote == null) {
      if (NATIVE) apply(decideStartupLanguage(stored, signals()));
      else { choice = stored.choice; source = stored.source === 'manual' ? 'manual' : 'default'; }
      publish();
    }
    persist();
  }).catch(() => {});
}
export async function forgetAccountLanguage(id: string) { await saved; await AsyncStorage.removeItem(`${KEY}:${id}`); }

const initialEpoch = revision;
let markLegacy: (value: boolean) => void = () => {};
/** Máy từng chạy app 1.0.1/1.0.2: có giá trị ngôn ngữ đã lưu KHÔNG nhãn (bản cũ luôn tự lưu lúc mở lần đầu; 1.0.3 luôn ghi nhãn). Đọc trước khi app ghi gì. */
export const legacyInstall = new Promise<boolean>(resolve => { markLegacy = resolve; });
/** Lần mở app: đọc lựa chọn đã lưu; chỉ chờ App Store (≤300 ms) khi kết quả còn phụ thuộc vào nó. */
async function startup() {
  const stored = parseSaved(await AsyncStorage.getItem(KEY).catch(() => null));
  markLegacy(!!stored && !stored.source);
  if (!NATIVE) { if (!owner && revision === initialEpoch && stored) { choice = stored.choice; source = stored.source === 'manual' ? 'manual' : 'default'; } return; }
  const needsStore = !stored || !stored.source || (stored.source === 'auto' && !stored.storeKnown);
  const storefront = needsStore ? await storefrontWithin(300) : currentStorefront();
  const decision = decideStartupLanguage(stored, { ...deviceInfo(), storefront });
  if (owner || revision !== initialEpoch) { deviceChoice = { choice: decision.language, source: decision.source }; return; }
  apply(decision); deviceChoice = { choice, source };
  if (decision.save) persist();
}
void startup().catch(() => {}).finally(() => { markLegacy(false); ready = true; publish(); });
export const languageState = () => snapshot;
export function useLanguage() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, languageState, languageState);
}
export function LanguageLifecycle() {
  useEffect(() => { publish(); }, []);
  return null;
}
