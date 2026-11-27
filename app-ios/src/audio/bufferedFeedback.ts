// Platform fallback: web keeps Web Audio, Android/older binaries use expo-audio.
export const bufferedFeedbackAvailable = false;
export async function prepareBufferedSounds(_sources: Record<string,number>): Promise<boolean> { return false; }
export function playBufferedSound(_name:string,_volume:number,_rate:number,_priority:number):boolean { return false; }
export function setBufferedSoundOn(_on:boolean):void {}
export function prepareBufferedHaptics():boolean { return false; }
export function bufferedHaptic(_kind:string):boolean { return false; }
