import type { SixSevenPort } from '../engine/sixSeven';
/** Native/other targets do not load the web visual or audio. */
export function useSixSeven(): SixSevenPort | undefined { return undefined; }
