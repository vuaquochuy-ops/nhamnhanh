import {useSyncExternalStore} from 'react';
import {audioPreferences,subscribeAudioPreferences,soundPreference,musicPreference} from './preferences';
export function useAudioSettings(){return useSyncExternalStore(subscribeAudioPreferences,audioPreferences,audioPreferences);}
export function useSoundOn(){return useSyncExternalStore(soundPreference.subscribe,soundPreference.get,soundPreference.get);}
export function useMusicOn(){return useSyncExternalStore(musicPreference.subscribe,musicPreference.get,musicPreference.get);}
