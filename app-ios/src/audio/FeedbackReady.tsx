import {useAndroidBackAction} from '../native/useAndroidBack';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { Text } from '../i18n/ui';
import { colors } from '../theme';
import { areGameSoundsReady, prepareGameSounds } from './sounds';
import { prepareHaptics } from './haptics';

/** No countdown, room connection or input starts before local cues are warm.
 * Normally preload finishes on Home. Cold deep links take this path as well. */
export function FeedbackReady({children,onBack}:{children:ReactNode;onBack:()=>void}){
 const [ready,setReady]=useState(areGameSoundsReady);
 useAndroidBackAction(onBack, !ready);
 useEffect(()=>{
   if(Platform.OS==='web')return;
   let alive=true;
   void prepareGameSounds().catch(()=>{}).then(()=>{if(alive){prepareHaptics();setReady(true);}});
   return()=>{alive=false;};
 },[]);
 if(ready)return <>{children}</>;
 return <View style={{flex:1,justifyContent:'center',alignItems:'center',gap:16,backgroundColor:colors.paper}}>
   <ActivityIndicator color={colors.ink}/><Text>Đang chuẩn bị ván…</Text>
   <Pressable accessibilityRole="button" onPress={onBack} style={{minHeight:44,padding:12}}><Text>Về màn hình chính</Text></Pressable>
 </View>;
}
