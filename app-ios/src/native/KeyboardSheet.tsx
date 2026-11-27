import {KeyboardAvoidingView, View, type KeyboardAvoidingViewProps} from 'react-native';

export function KeyboardSheet({webAvoiding = false, behavior, keyboardVerticalOffset, contentContainerStyle, enabled, ...props}: KeyboardAvoidingViewProps & {webAvoiding?: boolean}) {
  return webAvoiding ? <KeyboardAvoidingView {...props} behavior={behavior} keyboardVerticalOffset={keyboardVerticalOffset} contentContainerStyle={contentContainerStyle} enabled={enabled}/> : <View {...props}/>;
}
