import {forwardRef} from 'react';
import {ScrollView} from 'react-native';
import type {KeyboardScrollProps} from './KeyboardScroll.types';

// The web keeps the same ScrollView, props and DOM behavior as before.
export const KeyboardScroll = forwardRef<ScrollView, KeyboardScrollProps>(function KeyboardScroll(
  {keyboardAware: _keyboardAware, bottomOffset: _bottomOffset, extraKeyboardSpace: _extraKeyboardSpace, ...props}, ref,
) {
  return <ScrollView {...props} ref={ref}/>;
});
