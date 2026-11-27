import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeChoice, setTranslationLanguage, validChoice, type LanguageChoice } from './core';

const KEY = 'language:choice:v1';
const listeners = new Set<() => void>();
let choice: LanguageChoice = 'vi', owner: string | null = null, revision = 0, pending = false;
let snapshot: {choice:LanguageChoice;language:'vi'|'en';owner:string|null;ready:boolean;revision:number;pending:boolean} = { choice, language: choice, owner, ready: false, revision, pending };
setTranslationLanguage(choice);
const publish = () => {
  const language = choice;
  snapshot = { choice, language, owner, ready: true, revision, pending };
  setTranslationLanguage(language);
  if (Platform.OS === 'web' && typeof document !== 'undefined') { document.documentElement.lang = language; document.title = language === 'vi' ? 'Nhẩm Nhanh · Tính nhẩm mỗi ngày' : 'Nhẩm Nhanh · Daily mental math'; }
  listeners.forEach(fn => fn());
};
let saved = Promise.resolve();
const persist = () => {
  const key = owner ? `${KEY}:${owner}` : KEY, value = JSON.stringify({ choice, pending });
  saved = saved.then(() => AsyncStorage.setItem(key, value)).catch(() => {});
};
export function chooseLanguage(value: LanguageChoice) { if (!validChoice(value)) return; revision++; choice = value; pending = !!owner; publish(); persist(); }
export function confirmAccountLanguage(id: string, value: LanguageChoice) { if (owner === id && choice === value && pending) { pending = false; revision++; publish(); persist(); } }
// Mỗi tài khoản có cache riêng; callback đọc chậm không được ghi đè lựa chọn mới hay tài khoản khác.
function readSaved(value: string | null) {
  const legacy = normalizeChoice(value);
  if (legacy) return { choice: legacy, pending: false };
  try { const saved = JSON.parse(value ?? 'null'), choice = normalizeChoice(saved?.choice); return choice ? { choice, pending: saved.pending === true } : null; } catch { return null; }
}
export function bindAccountLanguage(id: string | null, remote?: LanguageChoice | null, requestRevision = revision) {
  remote = normalizeChoice(remote) ?? undefined;
  if (owner === id && remote === undefined) return;
  if (owner === id && remote != null) { if (!pending && requestRevision === revision && choice !== remote) { choice = remote; revision++; publish(); persist(); } return; }
  owner = id; const epoch = ++revision;
  choice = remote ?? 'vi'; pending = false; publish();
  void AsyncStorage.getItem(id ? `${KEY}:${id}` : KEY).then(value => {
    const saved = readSaved(value);
    if (owner !== id || revision !== epoch) return;
    if (saved && (remote == null || saved.pending)) { choice = saved.choice; pending = !!id && saved.pending; publish(); }
    persist();
  }).catch(() => {});
}
export async function forgetAccountLanguage(id:string){await saved;await AsyncStorage.removeItem(`${KEY}:${id}`);}
const initialEpoch = revision;
void AsyncStorage.getItem(KEY).then(value => { const saved = readSaved(value); if (!owner && revision === initialEpoch && saved) choice = saved.choice; publish(); }).catch(publish);
export const languageState = () => snapshot;
export function useLanguage() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, languageState, languageState);
}
export function LanguageLifecycle() {
  useEffect(() => { publish(); }, []);
  return null;
}
