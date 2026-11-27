import { setAudioModeAsync } from 'expo-audio';

let configured: Promise<void> | null = null;

/** Sound and music share one session; neither may race a category change at launch. */
export function prepareNativeAudio(): Promise<void> {
  configured ??= Promise.resolve().then(() => setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }))
    .catch(() => { configured = null; });
  return configured;
}
