import {Platform, type TextInputProps} from 'react-native';

/** Native Return actions never replace the existing web form handlers. */
export function nativeReturn(key: 'next' | 'go' | 'done', submit: () => void): Pick<TextInputProps, 'returnKeyType' | 'submitBehavior' | 'onSubmitEditing'> {
  return Platform.OS === 'web' ? {} : {
    returnKeyType: key,
    submitBehavior: key === 'next' ? 'submit' : 'blurAndSubmit',
    onSubmitEditing: submit,
  };
}
