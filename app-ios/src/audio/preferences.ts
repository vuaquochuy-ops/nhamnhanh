import AsyncStorage from '@react-native-async-storage/async-storage';

type Kind = 'sound' | 'music';
function preference(kind: Kind) {
  const key = `settings:${kind}`;
  let value = true;
  let revision = 0;
  let reading: Promise<void> | undefined;
  let writing = Promise.resolve();
  const listeners = new Set<() => void>();
  const publish = (next: boolean) => {
    if (value === next) return;
    value = next;
    listeners.forEach(listener => listener());
  };
  return {
    get: () => value,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    init: () => {
      if (!reading) {
        if (revision > 0) return reading = Promise.resolve();
        const epoch = revision;
        reading = AsyncStorage.getItem(key).then(saved => {
          // A slow storage read must not overwrite a choice made since it began.
          if (revision === epoch) publish(saved !== 'off');
        }).catch(() => {});
      }
      return reading;
    },
    set: (next: boolean) => {
      revision++;
      publish(next);
      // Preserve the last choice even when storage writes finish at different speeds.
      writing = writing.then(() => AsyncStorage.setItem(key, next ? 'on' : 'off')).catch(() => {});
      return writing;
    },
  };
}

export const soundPreference = preference('sound');
export const musicPreference = preference('music');

// Stable observable snapshot shared by all sound switches. Async preference
// restoration must notify already-mounted controls instead of leaving 'On' stale.
let snapshot={sound:true,music:true};
const listeners=new Set<()=>void>();
export const audioPreferences=()=>snapshot;
export function subscribeAudioPreferences(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function publishAudioPreferences(patch:Partial<typeof snapshot>){
 const next={...snapshot,...patch};
 if(next.sound===snapshot.sound&&next.music===snapshot.music)return;
 snapshot=next;listeners.forEach(listener=>listener());
}

soundPreference.subscribe(()=>publishAudioPreferences({sound:soundPreference.get()}));
musicPreference.subscribe(()=>publishAudioPreferences({music:musicPreference.get()}));
