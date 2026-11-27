import {useState} from 'react';
import {Linking,Platform,StyleSheet,Switch,View} from 'react-native';
import {Pressable,Text} from '../i18n/ui';
import {getLanguage,t} from '../i18n/core';
import {analyticsAllowed,chooseAnalytics} from '../account/analyticsConsent';
import {useAnalyticsConsent} from '../account/useAnalyticsConsent';
import {colors} from '../theme';

/** A settings control, not a first-run permission request. */
export function AnalyticsPrivacySettings(){
  const state=useAnalyticsConsent(),[expanded,setExpanded]=useState(false);
  const enabled=analyticsAllowed(),busy=!state.ready||state.saving;
  const change=async(value:boolean)=>{
    if(busy)return;
    try{await chooseAnalytics(value);}
    catch{/* Failed reads/writes leave analytics off and keep retry available. */}
  };
  if(Platform.OS==='web')return null;
  return <View>
    <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(value=>!value)} style={s.setting}>
      <Text style={s.settingTitle}>Quyền riêng tư</Text><Text style={s.note}>{!state.ready?'Đang tải…':enabled?'Phân tích đang bật':'Phân tích đang tắt'}</Text>
    </Pressable>
    {expanded&&<View style={s.settingsBody}>
      <View style={s.setting}>
        <Text style={[s.body,s.label]}>Phân tích dữ liệu sử dụng</Text>
        <Switch accessibilityLabel={t('Phân tích dữ liệu sử dụng')} value={enabled} disabled={busy} onValueChange={value=>void change(value)} trackColor={{false:colors.gridMajor,true:colors.ink}} thumbColor={colors.key} ios_backgroundColor={colors.gridMajor}/>
      </View>
      <Text style={s.note}>Dữ liệu sử dụng giúp phân tích và cải thiện trò chơi. Bạn có thể tắt bất cứ lúc nào; chấm điểm, lưu tiến độ và đồng bộ vẫn hoạt động.</Text>
      {state.saving&&<Text accessibilityLiveRegion="polite" style={s.note}>Đang lưu lựa chọn…</Text>}
      {state.error&&<Text accessibilityRole="alert" style={s.error}>Chưa đọc hoặc lưu được lựa chọn. Phân tích đang tắt; bạn có thể thử bật lại.</Text>}
      <Pressable accessibilityRole="link" onPress={()=>{void Linking.openURL(`https://nham-nhanh.vercel.app/privacy${getLanguage()==='en'?'.en':''}.html`).catch(()=>{});}} style={s.policy}><Text style={s.link}>Chính sách quyền riêng tư</Text></Pressable>
    </View>}
  </View>;
}
const s=StyleSheet.create({
  body:{fontSize:14,lineHeight:21,color:colors.ink},note:{fontSize:13,lineHeight:19,color:colors.inkSoft,flexShrink:1},label:{flex:1},
  error:{fontSize:14,lineHeight:21,color:colors.redPen},policy:{minHeight:44,justifyContent:'center'},link:{fontSize:13,lineHeight:19,color:colors.ink,textDecorationLine:'underline'},
  setting:{minHeight:52,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,paddingVertical:10},settingTitle:{fontSize:16,fontWeight:'600',color:colors.ink},settingsBody:{gap:8,paddingBottom:12},
});
