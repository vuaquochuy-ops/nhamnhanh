import {useEffect,useRef,useState} from 'react';
import {Modal,Platform,ScrollView,StyleSheet,View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Pressable,Text,TextInput} from '../i18n/ui';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {colors} from '../theme';
import {useIsDesktop} from './layout';
import {animateWebNode} from './useWebMotion';
import {escapeEnvironment,prepareEscape,markEscapePrompted,dismissEscape,escapeEvent} from '../account/browserEscape';
import {trackEngagement} from '../account/track';
import {groupFlow} from '../group/telemetry';
import type {GroupSnapshot} from '../net/groupProtocol';
import {inAppLabel,safariNoteEligible} from '../engine/safariNote';
import {roomCodeLabel} from '../engine/groupLobby';
import {LobbyIcon} from '../group/LobbyIcon';
import {copyText} from '../group/copyLink';
import {LobbyButton,lobbyColors} from '../group/GroupLobbyParts';
type Props={surface:'group'|'versus';context:'lobby'|'result';identity:string;room?:GroupSnapshot;opponent?:string};
const shown=new Set<string>();
export function SafariNote(props:Props&{card?:boolean}){
 const {card=false}=props;
 useLanguage();const desktop=useIsDesktop(),env=Platform.OS==='web'?escapeEnvironment():null,eligible=Platform.OS==='web'&&safariNoteEligible(env,desktop),[open,setOpen]=useState(false);
 const event=(action:string)=>{const extra={noteSurface:props.context,inApp:env?.inApp??''};if(props.surface==='group')groupFlow(action,props.room,extra);else trackEngagement('versus_invite','versus',{action,...extra});};
 useEffect(()=>{const key=`${props.surface}:${props.identity}:${props.context}`;if(eligible&&!shown.has(key)){shown.add(key);event('safari_note_shown');}},[eligible,props.identity,props.context]);
 if(!eligible)return null;
 const app=t(inAppLabel(env!.inApp!)),browser=env!.browser;
 const show=()=>{markEscapePrompted();event('safari_note_open');setOpen(true);};
 const title=props.surface==='group'?t('Điểm buổi này chỉ lưu tạm'):props.opponent?t('Tỷ số với {name} chỉ lưu tạm',{name:props.opponent}):t('Lịch sử đối đầu chỉ lưu tạm');
 const action=t('Mở {browser} ›',{browser});
 return <><Pressable accessibilityRole="button" accessibilityLabel={t('Kết quả chỉ lưu tạm trong {App}. Mở hướng dẫn chuyển sang {browser}',{App:app,browser})} onPress={show} style={card?s.card:s.pill}><LobbyIcon kind="download" size={card?22:14}/><View style={{flex:1,minWidth:0,gap:2}}>{card?<><Text style={s.cardTitle}>{title}</Text><Text style={s.body}>{t(props.surface==='group'?'Bạn đang chơi trong {App}. Mở {browser} để giữ tên và thành tích.':'Bạn đang chơi trong {App}. Mở {browser} để giữ tên và lịch sử đối đầu.',{App:app,browser})}</Text></>:<Text numberOfLines={1} style={s.pillText}>{t('Đang chơi trong {App} · kết quả chỉ lưu tạm',{App:app})}</Text>}</View><View style={card?s.cardAction:undefined}><Text style={[s.action,!card&&{textDecorationLine:'underline'}]}>{action}</Text></View></Pressable><SafariNoteSheet {...props} open={open} onClose={()=>setOpen(false)} onEvent={event}/></>;
}
export const SafariNotePill=(props:Props)=><SafariNote {...props}/>;
export const SafariNoteCard=(props:Props)=><SafariNote {...props} card/>;
export function SafariNoteSheet({open,onClose,onEvent,...props}:Props&{open:boolean;onClose:()=>void;onEvent:(action:string)=>void}){
 const env=Platform.OS==='web'?escapeEnvironment():null,insets=useSafeAreaInsets(),closeRef=useRef<View>(null),sheetRef=useRef<View>(null),touchY=useRef(0);
 const [busy,setBusy]=useState(false),[copied,setCopied]=useState(false),[error,setError]=useState(''),[manual,setManual]=useState('');
 const link=useRef<{url:string;expires:number}|null>(null),generation=useRef(0);
 const close=()=>{generation.current++;dismissEscape();onEvent('safari_note_later');onClose();};
 const prepare=async()=>{const row=await prepareEscape(props.surface,undefined,'prompt',props.surface);link.current={url:location.href,expires:row.expires};return link.current;};
 useEffect(()=>{
  if(!open||Platform.OS!=='web')return;let active=true;generation.current++;setBusy(true);setCopied(false);setManual('');setError('');
  void prepare().catch(()=>{if(active)setError('Chưa tạo được link chuyển tiến độ. Bấm sao chép để thử lại.');}).finally(()=>{if(active)setBusy(false);});
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};window.addEventListener('keydown',key,true);
  return()=>{active=false;generation.current++;window.removeEventListener('keydown',key,true);};
 },[open]);
 const copy=async()=>{const gen=generation.current;setBusy(true);setCopied(false);setError('');try{const row=link.current&&link.current.expires>Date.now()?link.current:await prepare();onEvent('safari_note_copy');escapeEvent('prompt_copy',props.surface);const ok=await copyText(row.url);if(generation.current===gen){setCopied(ok);setManual(ok?'':row.url);}}catch{if(generation.current===gen)setError('Chưa tạo được link chuyển tiến độ. Bấm sao chép để thử lại.');}finally{if(generation.current===gen)setBusy(false);}};
 if(Platform.OS!=='web'||!env?.inApp)return null;
 const app=t(inAppLabel(env.inApp)),browser=env.browser,menu=env.android?'⋮':'⋯';
 const status=props.surface==='group'?t('Sang {browser} bạn vẫn ở phòng {code}, giữ nguyên tên và điểm buổi.',{browser,code:roomCodeLabel(props.room?.code??'')}):props.context==='lobby'?t('Đối thủ đang chờ: chuyển sau trận để không rời phòng.'):t('Sang {browser} bạn vẫn giữ tên và lịch sử đối đầu với {name}.',{browser,name:props.opponent??t('đối thủ')});
 return <Modal transparent visible={open} animationType="none" onRequestClose={close} onShow={()=>{(closeRef.current as unknown as HTMLElement)?.focus?.();animateWebNode(sheetRef.current as unknown as HTMLElement,[{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:240,easing:'ease-out'});}}><View style={s.overlay}><Pressable accessibilityRole="button" accessibilityLabel="Đóng hướng dẫn" onPress={close} style={StyleSheet.absoluteFill}/><View ref={sheetRef} accessibilityViewIsModal aria-modal style={[s.sheet,{paddingBottom:34+insets.bottom}]} onTouchStart={e=>{touchY.current=e.nativeEvent.pageY;}} onTouchEnd={e=>{if(e.nativeEvent.pageY-touchY.current>90)close();}}><ScrollView contentContainerStyle={{gap:14}}><View style={s.head}><Text style={s.label}>{t('ĐANG MỞ TRONG {App}',{App:app.toLocaleUpperCase()})}</Text><Pressable ref={closeRef} accessibilityRole="button" accessibilityLabel="Đóng hướng dẫn" onPress={close} style={s.close}><Text style={{fontSize:28,color:colors.ink}}>×</Text></Pressable></View><Text style={s.title}>{t('Giữ kết quả bằng {browser}',{browser})}</Text><Text style={s.description}>{t('Trong {App}, tên và thành tích của bạn chỉ lưu tạm. Mở bằng {browser} để lần sau vào lại vẫn còn.',{App:app,browser})}</Text><View style={s.steps}>{[t('Bấm {menu} ở góc trên bên phải',{menu}),t(env.android?'Chọn “Mở trong Chrome”':'Chọn “Mở trong trình duyệt”')].map((text,i)=><View key={i} style={s.step}><View style={s.number}><Text style={s.numberText}>{i+1}</Text></View><Text style={s.stepText}>{text}</Text></View>)}</View><Text style={[s.status,props.surface==='versus'&&props.context==='lobby'&&{backgroundColor:lobbyColors.yellow,color:colors.ink}]}>{status}</Text><LobbyButton label={busy?'Đang giữ nhật ký và lưu thành tích…':t('Hoặc sao chép link để dán vào {browser}',{browser})} disabled={busy} onPress={()=>void copy()} style={{minHeight:50}}/>{copied&&<Text accessibilityLiveRegion="polite" style={s.body}>{t('✓ Đã chép link. Mở {browser} và dán vào thanh địa chỉ',{browser})}</Text>}{!!manual&&<><Text style={s.body}>Chạm giữ link để sao chép:</Text><TextInput readOnly selectTextOnFocus value={manual} accessibilityLabel="Link chuyển tiến độ" style={s.manual}/></>}{!!error&&<Text accessibilityLiveRegion="polite" style={[s.body,{color:colors.redPen}]}>{error}</Text>}<Pressable accessibilityRole="button" onPress={close} style={s.later}><Text style={s.description}>Để sau</Text></Pressable></ScrollView></View></View></Modal>;
}
const s=StyleSheet.create({pill:{minHeight:32,paddingHorizontal:10,borderWidth:1,borderStyle:'dashed',borderColor:colors.inkSoft,borderRadius:99,backgroundColor:lobbyColors.yellow,flexDirection:'row',gap:6,alignItems:'center',maxWidth:'100%',alignSelf:'center'},pillText:{fontSize:12,lineHeight:16,fontWeight:'700',color:colors.ink},action:{fontSize:12,fontWeight:'900',color:colors.ink,flexShrink:0},card:{borderWidth:1.5,borderColor:colors.ink,borderRadius:16,backgroundColor:lobbyColors.yellow,paddingVertical:12,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:12,marginTop:14},cardTitle:{fontSize:14,lineHeight:19,fontWeight:'900',color:colors.ink},body:{fontSize:12,lineHeight:17,color:colors.inkSoft},cardAction:{minHeight:44,paddingHorizontal:10,borderWidth:1.5,borderColor:colors.ink,borderRadius:10,backgroundColor:colors.key,justifyContent:'center',flexShrink:0},overlay:{flex:1,justifyContent:'flex-end',alignItems:'center',backgroundColor:'rgba(28,42,74,.55)'},sheet:{width:'100%',maxWidth:520,maxHeight:'92%',backgroundColor:colors.paper,borderTopWidth:2,borderColor:colors.ink,borderTopLeftRadius:22,borderTopRightRadius:22,paddingTop:18,paddingHorizontal:20},head:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},label:{fontSize:11,fontWeight:'900',letterSpacing:1,color:colors.inkSoft,flex:1},close:{width:44,height:44,alignItems:'center',justifyContent:'center'},title:{fontSize:24,lineHeight:29,fontWeight:'900',color:colors.ink},description:{fontSize:14,lineHeight:21,color:colors.inkSoft},steps:{borderWidth:1.5,borderColor:colors.ink,borderRadius:14,padding:12,backgroundColor:colors.key,gap:14},step:{flexDirection:'row',alignItems:'center',gap:10},number:{width:26,height:26,borderRadius:13,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},numberText:{fontSize:13,fontWeight:'900',color:colors.highlighter},stepText:{flex:1,fontSize:15,fontWeight:'700',color:colors.ink},status:{fontSize:13,lineHeight:19,fontWeight:'700',paddingVertical:8,paddingHorizontal:10,borderRadius:10,backgroundColor:'#DFF3EA',color:lobbyColors.green},later:{minHeight:44,alignItems:'center',justifyContent:'center'},manual:{minHeight:44,borderWidth:1.5,borderColor:colors.ink,padding:8,backgroundColor:colors.key}});
