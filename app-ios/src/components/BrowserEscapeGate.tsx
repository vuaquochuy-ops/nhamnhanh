import {useEffect,useState,type ReactNode} from 'react';
import {Platform,View,StyleSheet} from 'react-native';
import {Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {Button} from './Button';
import {colors} from '../theme';
import {startBrowserEscape,escapeArrival,escapeEvent,escapeEnvironment} from '../account/browserEscape';
import {formatRecord} from '../engine/modes';

/** Resolve the capability and guest storage before AccountProvider mounts or issues tickets. */
export function BrowserEscapeGate({children}:{children:ReactNode}){
  useLanguage();
  const [ready,setReady]=useState(Platform.OS!=='web'),[error,setError]=useState(false),[notice,setNotice]=useState(false);
  const boot=()=>{setError(false);void startBrowserEscape().then(()=>{setReady(true);setNotice(!!escapeArrival);},()=>{setError(true);escapeEvent('arrival_error_shown');});};
  useEffect(()=>{if(Platform.OS==='web')boot();},[]);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(false),10000);return()=>clearTimeout(timer);},[notice]);
  if(Platform.OS!=='web')return <>{children}</>;
  if(!ready)return <View style={s.loading}><Text style={s.text}>{error?'Chưa mang được kỷ lục. Quay lại Threads, mở game rồi bấm lại nút chuyển.':'Đang chuẩn bị…'}</Text>{error&&<><Button label="Thử lại" onPress={()=>{escapeEvent('arrival_retry');boot();}}/><Button label="Tiếp tục chơi" variant="quiet" onPress={()=>{escapeEvent('arrival_continue');setReady(true);}}/></>}</View>;
  const row=escapeArrival,br=escapeEnvironment()?.browser??'Safari';
  return <>{children}{notice&&row&&<View style={s.notice} accessibilityLiveRegion="polite"><Text style={s.text}>{row.mode&&row.mode!=='group'&&row.mode!=='versus'&&row.pb!==undefined?t('✓ Đã chuyển kỷ lục {pb} sang {browser}',{pb:formatRecord(row.mode,row.pb),browser:br}):t('✓ Đã chuyển tiến độ sang {browser}',{browser:br})}</Text><Text style={s.sub}>Chơi tiếp ở đây nhé.</Text></View>}</>;
}
const s=StyleSheet.create({sub:{fontSize:14,lineHeight:20,color:colors.inkSoft},loading:{flex:1,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center',padding:24,gap:16},text:{fontSize:16,lineHeight:23,color:colors.ink},notice:{position:'absolute',top:16,left:16,right:16,maxWidth:560,alignSelf:'center',backgroundColor:colors.key,borderWidth:2,borderColor:colors.tick,borderRadius:12,padding:14}});
