import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { SERVER_PORT } from './protocol';

/**
 * Tìm địa chỉ server.
 * - Nếu có biến môi trường EXPO_PUBLIC_SERVER_URL (sau này khi đưa server lên mạng) thì dùng nó.
 * - Khi đang phát triển: server chạy trên chính cái Mac đang chạy `npx expo start`,
 *   nên lấy luôn địa chỉ IP của Mac mà Expo Go đang kết nối tới.
 */
export function serverUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_SERVER_URL;
  if (fromEnv) return fromEnv;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if(process.env.EXPO_PUBLIC_APP_ENV==='staging')return `${window.location.protocol==='https:'?'wss:':'ws:'}//${window.location.host}`;
    return `ws://${window.location.hostname}:${SERVER_PORT}`;
  }
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `ws://${host ?? 'localhost'}:${SERVER_PORT}`;
}
