import {createContext,forwardRef,useContext} from 'react';
import {Pressable,StyleSheet,View,type TextInputProps} from 'react-native';
import {Text,type TextInput} from '../i18n/ui';
import {t} from '../i18n/core';
import {NativeField} from '../native/NativeChrome';
import {colors} from '../theme';
export const AuthFieldFocusContext=createContext<()=>void>(()=>{});
export const AuthField=forwardRef<TextInput,TextInputProps&{label:string;hint?:string;error?:string;reveal?:boolean;onToggleReveal?:()=>void}>(function AuthField({onToggleReveal,reveal,...props},ref){
 const focus=useContext(AuthFieldFocusContext);
 return <View><NativeField {...props} ref={ref} onFocus={e=>{focus();props.onFocus?.(e);}} style={[onToggleReveal&&{paddingRight:68},props.style]}/>{onToggleReveal&&<Pressable accessibilityRole="button" accessibilityLabel={t(reveal?'Ẩn mật khẩu':'Hiện mật khẩu')} accessibilityState={{selected:!!reveal}} onPress={onToggleReveal} style={s.eye}><Text style={s.label}>{reveal?'Ẩn':'Hiện'}</Text></Pressable>}</View>;
});
const s=StyleSheet.create({eye:{position:'absolute',right:4,top:23,height:48,minWidth:56,alignItems:'center',justifyContent:'center'},label:{fontSize:14,fontWeight:'700',color:colors.ink}});
