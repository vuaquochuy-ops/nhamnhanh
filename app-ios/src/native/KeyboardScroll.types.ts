import type {ScrollViewProps} from 'react-native';

export type KeyboardScrollProps = ScrollViewProps & {
  keyboardAware?: boolean;
  bottomOffset?: number;
  extraKeyboardSpace?: number;
};
