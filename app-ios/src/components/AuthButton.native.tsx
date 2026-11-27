import {Pressable,StyleSheet} from 'react-native';
import {Text} from '../i18n/ui';
import {NativeButton} from '../native/NativeChrome';
import {colors} from '../theme';
export function Button({label,onPress,variant='primary',disabled}:{label:string;onPress:()=>void;variant?:'primary'|'secondary'|'quiet';disabled?:boolean}){
 return variant==='quiet'?<Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={s.quiet}><Text style={s.label}>{label}</Text></Pressable>:<NativeButton light={variant==='secondary'} disabled={disabled} onPress={onPress}>{label}</NativeButton>;
}
const s=StyleSheet.create({quiet:{minHeight:44,alignItems:'center',justifyContent:'center'},label:{color:colors.inkSoft,fontSize:15,fontWeight:'600',textAlign:'center'}});
