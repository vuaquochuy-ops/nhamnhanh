import { forwardRef, type ReactNode } from 'react';
import { Animated, Text as NativeText, TextInput as NativeInput, Pressable as NativePressable, View as NativeView, type TextProps, type TextInputProps, type PressableProps, type ViewProps } from 'react-native';
import { Text as NativeSvgText, type TextProps as SvgTextProps } from 'react-native-svg';
import { t,getLanguage,singularUnit } from './core';
import { useLanguage } from './store';
import {fixedTextProps} from './fontScaling';
export type Text = NativeText;
export type TextInput = NativeInput;
export type View = NativeView;

function copyChildren(children: ReactNode): ReactNode {
  if (typeof children === 'string') return t(children);
  if (!Array.isArray(children)) return children;
  return children.map((child,i) => {
    const value=copyChildren(child);
    return getLanguage()==='en'&&typeof value==='string'&&children[i-1]===1?singularUnit(value):value;
  });
}
function labels<T extends { accessibilityLabel?: string; accessibilityHint?: string; 'aria-label'?: string }>(props: T): T {
  return { ...props, ...(props.accessibilityLabel ? { accessibilityLabel: t(props.accessibilityLabel) } : {}), ...(props.accessibilityHint ? { accessibilityHint: t(props.accessibilityHint) } : {}), ...(props['aria-label'] ? { 'aria-label': t(props['aria-label']) } : {}) };
}
// Bản dịch ở biên hiển thị: không thay engine, snapshot mạng, nhật ký hoặc dữ liệu người chơi.
export const Text = forwardRef<NativeText, TextProps & { verbatim?: boolean }>(function CopyText({ children, verbatim, ...props }, ref) {
  useLanguage(); return <NativeText {...(verbatim ? props : labels(props))} {...fixedTextProps} ref={ref}>{verbatim ? children : copyChildren(children)}</NativeText>;
});
export const TextInput = forwardRef<NativeInput, TextInputProps>(function CopyInput(props, ref) {
  useLanguage(); return <NativeInput {...labels(props)} {...fixedTextProps} placeholder={props.placeholder ? t(props.placeholder) : undefined} ref={ref} />;
});
export const Pressable = forwardRef<NativeView, PressableProps>(function CopyPressable(props, ref) {
  useLanguage(); return <NativePressable {...labels(props)} ref={ref} />;
});
export const View = forwardRef<NativeView, ViewProps>(function CopyView(props, ref) {
  useLanguage(); return <NativeView {...labels(props)} ref={ref} />;
});
export const SvgText = forwardRef<NativeSvgText, SvgTextProps & { verbatim?: boolean }>(function CopySvgText({ children, verbatim, ...props }, ref) {
  useLanguage(); return <NativeSvgText {...props} ref={ref}>{verbatim ? children : copyChildren(children)}</NativeSvgText>;
});
export const AnimatedText = Animated.createAnimatedComponent(Text);
