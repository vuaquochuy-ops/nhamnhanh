import {PixelRatio,Platform} from 'react-native';
import {systemFontScaleMeta} from '../engine/fontScale';
export const visitFontScale=()=>systemFontScaleMeta(Platform.OS,PixelRatio.getFontScale());
