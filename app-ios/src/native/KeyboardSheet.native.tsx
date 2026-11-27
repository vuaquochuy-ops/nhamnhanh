import type {KeyboardAvoidingViewProps} from 'react-native';
import {KeyboardAvoidingView} from 'react-native-keyboard-controller';

// Modal roots resize in step with the keyboard; the body remains scrollable.
export function KeyboardSheet({webAvoiding: _webAvoiding, ...props}: KeyboardAvoidingViewProps & {webAvoiding?: boolean}) {
  return <KeyboardAvoidingView {...props} behavior="padding" automaticOffset/>;
}
