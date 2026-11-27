import {useState} from 'react';
import {Linking,Modal,StyleSheet,View} from 'react-native';
import {getLanguage} from '../i18n/core';
import {Pressable,Text} from '../i18n/ui';
import {LanguageSettings} from '../i18n/LanguageSettings';
import {colors} from '../theme';

export function LegalLinks(){
 const [languageOpen,setLanguageOpen]=useState(false);
 const close=()=>setLanguageOpen(false);
 return <>
  <View style={s.links}>
   {([['Quyền riêng tư','privacy'],['Hỗ trợ','support']] as const).map(([label,page])=><Pressable key={page} accessibilityRole="link" accessibilityLabel={label} onPress={()=>{void Linking.openURL(`https://nham-nhanh.vercel.app/${page}${getLanguage()==='en'?'.en':''}.html?lang=${getLanguage()}`).catch(()=>{});}} style={s.link}><Text style={s.linkText}>{label}</Text></Pressable>)}
   <Pressable accessibilityRole="button" accessibilityLabel="Ngôn ngữ / Language" accessibilityState={{expanded:languageOpen}} onPress={()=>setLanguageOpen(true)} style={s.link}><Text verbatim style={s.linkText}>Ngôn ngữ / Language</Text></Pressable>
  </View>
  <Modal transparent visible={languageOpen} animationType="fade" onRequestClose={close}>
   <View style={s.overlay}>
    <View accessibilityViewIsModal style={s.dialog}>
     {languageOpen&&<LanguageSettings initiallyOpen/>}
     <Pressable accessibilityRole="button" accessibilityLabel="Đóng / Close" onPress={close} style={s.close}><Text verbatim style={s.linkText}>Đóng / Close</Text></Pressable>
    </View>
   </View>
  </Modal>
 </>;
}
const s=StyleSheet.create({
 links:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:16,paddingVertical:8},
 link:{minHeight:44,justifyContent:'center'},
 linkText:{fontSize:14,color:colors.inkSoft,textDecorationLine:'underline'},
 overlay:{flex:1,backgroundColor:'rgba(28,42,74,0.35)',justifyContent:'center',alignItems:'center',padding:20},
 dialog:{width:'100%',maxWidth:420,backgroundColor:colors.paper,borderWidth:2,borderColor:colors.ink,borderRadius:20,padding:20},
 close:{minHeight:44,justifyContent:'center',alignItems:'center'},
});
