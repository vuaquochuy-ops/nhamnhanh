import {forwardRef,type ReactNode} from 'react';
import {Text as NativeText,Pressable as NativePressable,type TextProps,type PressableProps,type View} from 'react-native';
import {usePracticeTextStyle} from '../../components/tabletLayout';
import {useLanguage} from '../../i18n/store';
import {practiceText} from './text';
import {fixedTextProps} from '../../i18n/fontScaling';
function childrenCopy(children:ReactNode):ReactNode{
 if(typeof children==='string')return practiceText(children,'en');
 if(!Array.isArray(children))return children;
 const output:ReactNode[]=[];let text='';
 const flush=()=>{if(text){output.push(practiceText(text,'en'));text='';}};
 for(const child of children){if(typeof child==='string'||typeof child==='number')text+=String(child);else{flush();output.push(child);}}
 flush();return output;
}
function labels<T extends {accessibilityLabel?:string;accessibilityHint?:string}>(props:T):T{
 return {...props,...(props.accessibilityLabel?{accessibilityLabel:practiceText(props.accessibilityLabel,'en')}:{}),...(props.accessibilityHint?{accessibilityHint:practiceText(props.accessibilityHint,'en')}:{})};
}
// Only presentation copy is composed; formulas, callback values and the original
// Vietnamese children retain their identity in the original language.
export const Text=forwardRef<NativeText,TextProps>(function PracticeText({children,style,...props},ref){
 const textStyle=usePracticeTextStyle(style);
 const {language}=useLanguage();return <NativeText {...(language==='en'?labels(props):props)} {...fixedTextProps} ref={ref} style={textStyle}>{language==='en'?childrenCopy(children):children}</NativeText>;
});
export const Pressable=forwardRef<View,PressableProps>(function PracticePressable(props,ref){
 const {language}=useLanguage();return <NativePressable {...(language==='en'?labels(props):props)} ref={ref}/>;
});
