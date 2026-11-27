import {useKeyboardState} from 'react-native-keyboard-controller';

export function useKeyboardVisible() {
  return useKeyboardState(state => state.isVisible);
}
