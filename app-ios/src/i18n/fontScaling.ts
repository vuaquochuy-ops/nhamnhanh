import {Platform} from 'react-native';

/** Game geometry uses points. Keep the browser's existing accessibility behavior. */
export const fixedTextProps = Platform.OS === 'web' ? {} : {
  allowFontScaling: false,
  maxFontSizeMultiplier: 1,
} as const;
