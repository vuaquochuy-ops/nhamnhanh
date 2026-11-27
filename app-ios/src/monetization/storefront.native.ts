import {Platform} from 'react-native';
import {normalizeStorefront} from './storefrontCode';
import {QA, qaStorefront} from './qa';

/** StoreKit 2 `Storefront.current.countryCode` qua expo-iap. Chỉ iOS; lỗi/không có tài khoản = null ("không rõ"). */
export async function readStorefront(): Promise<string | null> {
  if (QA) return normalizeStorefront(await qaStorefront());
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const iap = require('expo-iap') as typeof import('expo-iap');
    return normalizeStorefront(await iap.getStorefront());
  } catch { return null; }
}
