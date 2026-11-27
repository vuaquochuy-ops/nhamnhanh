import {Pressable} from 'react-native';
import {Pressable as CopyPressable, Text} from '../i18n/ui';
import {useAudioSettings} from '../audio/useAudioSettings';

import {isSoundOn, setSoundOn} from '../audio/sounds';
import {isMusicOn, setMusicOn} from '../audio/music';
import {colors} from '../theme';

/** Tắt tiếng ngay trong trận, không cần rời màn chơi. */
export function AudioToggle() {
  const {sound,music}=useAudioSettings();
  const on=sound||music;
  return <CopyPressable accessibilityRole="switch" accessibilityLabel="Bật/tắt âm thanh khi chơi"
    accessibilityState={{ checked: on }} onPress={() => {
      const next = !(isSoundOn() || isMusicOn());
      void setSoundOn(next); void setMusicOn(next);
    }} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ color: colors.inkSoft, fontSize: 18 }}>{on ? '♫' : '♫̸'}</Text>
  </CopyPressable>;
}
