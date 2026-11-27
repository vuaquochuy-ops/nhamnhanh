import {useState} from 'react';
import {StyleSheet} from 'react-native';
import {Text,View,Pressable} from './ui';
import {chooseLanguage,useLanguage} from './store';
import type {LanguageChoice} from './core';
import {useAccount} from '../account/AccountProvider';
import {colors} from '../theme';
import {trackEngagement} from '../account/track';
export function LanguageSettings({initiallyOpen=false}:{initiallyOpen?:boolean}={}){
  const state=useLanguage(),account=useAccount(),[open,setOpen]=useState(initiallyOpen),[busy,setBusy]=useState(false),[error,setError]=useState(false);
  const save=async(choice:LanguageChoice)=>{
    // Đo độ sai của cơ chế tự đoán (spec 2.7): đổi từ giá trị app tự đoán là wasAuto=1.
    if(choice!==state.choice)trackEngagement('language_change',undefined,{from:state.choice,to:choice,wasAuto:state.source==='manual'||state.source==='account'?0:1});
    chooseLanguage(choice);setError(false);
    if(!account.user)return;
    setBusy(true);try{await account.saveLanguage(choice);}catch{setError(true);}finally{setBusy(false);}
  };
  return <View style={s.root}>
    <Pressable accessibilityRole="button" accessibilityLabel="Ngôn ngữ / Language" accessibilityState={{expanded:open}} onPress={()=>setOpen(!open)} style={s.row}>
      <Text style={s.label}>Ngôn ngữ / Language</Text><Text style={s.value}>{state.choice==='vi'?'Tiếng Việt':'English'} {open?'⌃':'⌄'}</Text>
    </Pressable>
    {open&&<View accessibilityRole="radiogroup" accessibilityLabel="Ngôn ngữ / Language">
      {([['vi','Tiếng Việt'],['en','English']] as const).map(([value,label])=><Pressable key={value} disabled={busy} accessibilityRole="radio" accessibilityState={{checked:state.choice===value,disabled:busy}} onPress={()=>void save(value)} style={s.row}><Text verbatim style={s.label}>{label}</Text><Text style={s.value}>{state.choice===value?'●':'○'}</Text></Pressable>)}
      {error&&state.pending&&<Text style={s.hint}>Đã đổi trên thiết bị. Lựa chọn sẽ được đồng bộ tài khoản khi có mạng.</Text>}
    </View>}
  </View>;
}
const s=StyleSheet.create({root:{marginVertical:8,borderBottomWidth:1,borderColor:colors.gridMajor},row:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},label:{fontSize:15,color:colors.ink,fontWeight:'600'},value:{fontSize:14,color:colors.inkSoft},hint:{fontSize:13,lineHeight:19,color:colors.inkSoft,marginBottom:12}});
