import { isSoundOn, loadWebBuffer, playLoadedWebSound } from './sounds';
import { duckMusic } from './music';
const KEY = 'six-seven-f';
let ready = false, preparing: Promise<void> | null = null;
export function prepareSixSevenSound() {
  preparing ??= loadWebBuffer(KEY, require('../../assets/sounds/six-seven-f.mp3')).then(buffer => { ready = !!buffer; });
  return preparing;
}
export function playSixSevenSound(milestone: boolean) {
  if (!ready || milestone || !isSoundOn()) return;
  duckMusic(1500); playLoadedWebSound(KEY, { volume: .8, priority: 2 });
}
