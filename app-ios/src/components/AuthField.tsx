import {t} from '../i18n/core';
import {createContext,forwardRef,useContext} from 'react';
import {Pressable,StyleSheet,View,type TextInputProps} from 'react-native';
import {Text,TextInput} from '../i18n/ui';
import {colors} from '../theme';
export const AuthFieldFocusContext=createContext<()=>void>(()=>{});
/** Module-level component and stable TextInput: state changes never replace a composing field. */
export const AuthField=forwardRef<TextInput,TextInputProps&{label:string;hint?:string;error?:string;reveal?:boolean;onToggleReveal?:()=>void}>(function AuthField({label,hint,error,reveal,onToggleReveal,style,...props},ref){
 const focus=useContext(AuthFieldFocusContext);
 return <View style={s.field}>
  <Text style={s.label}>{label}</Text>
  <View style={s.row}><TextInput ref={ref} {...props} onFocus={e=>{focus();props.onFocus?.(e);}} accessibilityLabel={props.accessibilityLabel??label} aria-invalid={!!error} style={[s.input,!!error&&s.invalid,!!onToggleReveal&&s.password,style]}/>
  {onToggleReveal&&<Pressable accessibilityRole="button" accessibilityLabel={t(reveal?'Ẩn mật khẩu':'Hiện mật khẩu')} accessibilityState={{selected:!!reveal}} onPress={onToggleReveal} style={s.eye}><Text style={s.eyeText}>{reveal?'Ẩn':'Hiện'}</Text></Pressable>}</View>
  {(!!error||!!hint)&&<Text accessibilityLiveRegion={error?'polite':'none'} style={[s.hint,!!error&&s.error]}>{error||hint}</Text>}
 </View>;
});
const s=StyleSheet.create({field:{gap:6},label:{fontSize:14,fontWeight:'700',color:colors.ink},row:{position:'relative'},input:{backgroundColor:colors.key,borderColor:colors.ink,borderWidth:2,borderRadius:10,paddingHorizontal:14,paddingVertical:13,fontSize:17,color:colors.ink,minHeight:50},password:{paddingRight:68},invalid:{borderColor:colors.redPen},hint:{fontSize:13,lineHeight:19,color:colors.inkSoft},error:{color:colors.redPen},eye:{position:'absolute',right:4,top:3,bottom:3,minWidth:56,alignItems:'center',justifyContent:'center'},eyeText:{fontSize:14,fontWeight:'700',color:colors.ink}});
