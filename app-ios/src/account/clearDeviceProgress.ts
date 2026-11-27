import AsyncStorage from '@react-native-async-storage/async-storage';
import {MODES,storageRules} from '../engine/modes';
import type {Best} from './api';

// These older records are shared by every login on this installation. Once an
// account signs out, the next guest must not inherit its scores or local NQ.
export async function clearDeviceProgress(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  const personal = keys.filter(key =>
    key.startsWith('pb:') ||
    key.startsWith('ghost:') ||
    key.startsWith('best-title:') ||
    key.startsWith('nq-local:') ||
    key === 'sprint-mastery:cache:v1:guest' ||
    (key.startsWith('mastery-best:') && key.includes(':guest:'))
  );
  if (personal.length) await AsyncStorage.multiRemove(personal);
}

// The result screen also compares against local PBs. Rebuild that baseline from
// the account's confirmed records after changing identity.
export async function seedAccountDeviceBests(records: Best[]): Promise<void> {
  await clearDeviceProgress();
  await mergeAccountDeviceBests(records);
}

export async function mergeAccountDeviceBests(records: Best[]): Promise<void> {
  const bests = records
    .filter(record => record.mode in MODES)
    .filter(record => Number.isFinite(record.value) && record.value >= 0 && (record.mode !== 'sprint' || record.value > 0))
    .filter(record => record.mode !== 'zen' || !record.rules || record.rules === storageRules('zen'));
  for(const record of bests){
    const key=`pb:${storageRules(record.mode)}:${record.mode}`;
    const raw=await AsyncStorage.getItem(key);
    const old=raw===null?null:Number(raw);
    if(old===null||!Number.isFinite(old)||(MODES[record.mode].better==='lower'?record.value<old:record.value>old))
      await AsyncStorage.setItem(key,String(record.value));
  }
}
