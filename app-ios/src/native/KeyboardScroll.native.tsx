import {forwardRef, type Ref} from 'react';
import {Platform, ScrollView} from 'react-native';
import {KeyboardAwareScrollView, type KeyboardAwareScrollViewRef} from 'react-native-keyboard-controller';
import type {KeyboardScrollProps} from './KeyboardScroll.types';

export const KeyboardScroll = forwardRef<ScrollView, KeyboardScrollProps>(function KeyboardScroll(
  {keyboardAware = true, bottomOffset = 24, extraKeyboardSpace = bottomOffset + 20, keyboardShouldPersistTaps = 'handled', ...props}, ref,
) {
  // Auto-sized sheets already resize via KeyboardSheet. A plain scroller there
  // avoids the second keyboard inset fighting the sheet's changing height.
  if (!keyboardAware) return <ScrollView {...props} ref={ref}
    keyboardShouldPersistTaps={keyboardShouldPersistTaps}
    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    automaticallyAdjustKeyboardInsets={false}/>;
  return <KeyboardAwareScrollView
    {...props}
    ref={ref as Ref<KeyboardAwareScrollViewRef>}
    // The controller follows the text caret, which sits above the field border.
    // Include native input padding so the requested gap also clears the border.
    bottomOffset={bottomOffset + 20}
    extraKeyboardSpace={extraKeyboardSpace}
    keyboardShouldPersistTaps={keyboardShouldPersistTaps}
    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    automaticallyAdjustKeyboardInsets={false}
  />;
});
