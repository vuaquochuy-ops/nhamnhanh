import {nativeReturn} from '../../native/formReturn';
import {KeyboardScroll} from '../../native/KeyboardScroll';
import {useEffect,useState} from 'react';
import {Platform,Pressable,ScrollView,Share,StyleSheet,View} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {Text,TextInput} from '../../i18n/ui';
import {t,localeTag} from '../../i18n/core';
import {Button} from '../../components/Button';
import {WebMotionView} from '../../components/useWebMotion';
import {colors,GRID,num} from '../../theme';
import {trackEngagement} from '../../account/track';
import {pairBucket} from '../../engine/channelTracking';
import {formattedRoomCode,versusInviteUrl} from '../../versus/invite';
import type {RoomMsg} from '../../net/useVersus';
import type {InviteError,LobbyPlayer,RoomPair} from '../../net/protocol';

export const inviteEvent=(action:string,extra:Record<string,unknown>={})=>trackEngagement('versus_invite','versus',{action,...extra});
const measured=new Set<string>();
function once(key:string){if(measured.has(key))return false;try{if(Platform.OS==='web'&&sessionStorage.getItem('versus:measure:'+key))return false;if(Platform.OS==='web')sessionStorage.setItem('versus:measure:'+key,'1');}catch{}measured.add(key);return true;}
export function RoomHeading({small,title,accent,joined=false}:{small:string;title:string;accent?:string;joined?:boolean}){
 return <View style={s.heading}><Text style={s.eyebrow}>{small}</Text><View style={s.titleRow}><Text accessibilityRole="header" style={[s.title,{flex:1}]} verbatim>{joined?<><Text style={{color:colors.tick}}>✓ </Text>{title.startsWith('✓') ? title.slice(1).trimStart() : title}</>:title}</Text>{accent&&<Text style={s.accent}>{accent}</Text>}</View></View>;
}
export function Avatar({name,mine,waiting=false}:{name:string;mine?:boolean;waiting?:boolean}){
 const child=<View style={[s.avatar,{backgroundColor:mine?colors.highlighter:waiting?colors.paper:colors.ink,borderStyle:waiting?'dashed':'solid'}]}><Text verbatim style={[s.avatarText,{color:mine||waiting?colors.ink:colors.key}]}>{waiting?'?':Array.from(name.trim())[0]?.toLocaleUpperCase()??'?'}</Text></View>;
 return waiting?<WebMotionView motionKey="waiting-friend" frames={[{opacity:1},{opacity:.45},{opacity:1}]} options={{duration:1500,iterations:Infinity}}>{child}</WebMotionView>:child;
}
export function RoomFaceoff({me,other}:{me?:LobbyPlayer;other?:LobbyPlayer}){
 return <View style={s.faceoff}>
  {[me,other].map((player,i)=><View key={i} style={[s.player,!player&&{borderStyle:'dashed',backgroundColor:'transparent'}]}>
   <Avatar name={player?.name??''} mine={i===0} waiting={!player}/><Text verbatim={!!player} numberOfLines={1} style={s.name}>{player?.name??t('Bạn của bạn')}</Text>
   <View style={[s.statusTag,player?.ready&&{backgroundColor:colors.tick}]}><Text style={[s.status,player?.ready&&{color:colors.key}]}>{!player?'Đang chờ…':player.connected===false?'Đang kết nối lại…':player.ready?'Sẵn sàng':i===0?(other?'Bạn · Chưa sẵn sàng':'Bạn'):'Chưa sẵn sàng'}</Text></View>
  </View>)}
  <View style={s.vs}><Text verbatim style={s.vsText}>VS</Text></View>
 </View>;
}
export function RoomHistory({pair,myId,otherId,myName,otherName}:{pair?:RoomPair;myId:string;otherId:string;myName:string;otherName:string}){
 if(!pair)return <View style={[s.history,{borderStyle:'dashed'}]}><Text style={s.eyebrow}>LỊCH SỬ ĐỐI ĐẦU</Text><Text style={s.emptyTitle}>Lần đầu hai bạn đối đầu</Text><Text style={s.sub}>Trận này mở tỷ số!</Text></View>;
 const recent=pair.recent[myId]??[],copy=pair.last?.winner===null?t('Trận trước hòa. Phân thắng bại thôi!'):pair.last?.winner===myId?t('Trận trước bạn thắng. Giữ phong độ nhé!'):t('Trận trước {name} thắng. Gỡ lại nào!',{name:otherName});
 return <View style={s.history}>
  <View style={s.historyHead}><Text style={s.eyebrow}>LỊCH SỬ ĐỐI ĐẦU</Text><Text style={s.meta}>{t('{n} trận · từ {date}',{n:pair.total,date:new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(pair.since))})}</Text></View>
  <View style={s.scoreRow}><View style={s.scoreSide}><Text style={s.score} verbatim>{pair.wins[myId]??0}</Text><Text verbatim numberOfLines={1} style={s.scoreName}>{myName}</Text></View><Text style={s.dash}>–</Text><View style={s.scoreSide}><Text style={s.score} verbatim>{pair.wins[otherId]??0}</Text><Text verbatim numberOfLines={1} style={s.scoreName}>{otherName}</Text></View></View>
  <View style={s.recent}><Text style={s.recentLabel}>5 trận gần nhất của bạn</Text><View accessibilityRole="image" accessibilityLabel={t('5 trận gần nhất của bạn')+': '+recent.map(r=>t(r==='win'?'Thắng':r==='loss'?'Thua':'Hòa')).join(', ')} style={s.dots}>{recent.map((r,i)=><View key={i} style={[s.dot,{backgroundColor:r==='win'?colors.tick:r==='loss'?colors.redPen:colors.inkSoft}]}><Text verbatim style={s.dotText}>{r==='win'?'✓':r==='loss'?'✕':'–'}</Text></View>)}</View></View>
  <Text verbatim style={s.reminder}>{copy}</Text>
 </View>;
}
export function RoomInvite({room}:{room:RoomMsg}){
 const[notice,setNotice]=useState(''),code=formattedRoomCode(room.code),url=versusInviteUrl(room.code);
 useEffect(()=>{if(once('shown:'+room.code+':'+room.players[0]?.id))inviteEvent('invite_shown');},[room.code]);
 const write=async(text:string)=>{if(Platform.OS==='web'&&navigator.clipboard)await navigator.clipboard.writeText(text);else await Clipboard.setStringAsync(text);};
 const copy=async(kind:'link'|'code')=>{try{await write(kind==='link'?url:room.code);inviteEvent(kind==='link'?'invite_copy_link':'invite_copy_code');setNotice('Đã sao chép.');}catch{inviteEvent('invite_failed');setNotice('Chưa sao chép được. Bạn có thể đọc mã phòng ở trên.');}};
 const share=async()=>{
  inviteEvent('invite_share');setNotice('');const text=t('Đấu nhẩm 1v1 với mình không? Bấm link là vào thẳng phòng {code}, không cần cài app. {link}',{code,link:url});
  try{
   if(Platform.OS==='web'&&navigator.share){await navigator.share({title:t('Nhẩm Nhanh · Đấu 1v1'),text});inviteEvent('invite_shared');}
   else if(Platform.OS==='web'){await write(text);inviteEvent('invite_shared');setNotice('Đã sao chép lời mời. Dán vào tin nhắn gửi bạn nhé.');}
   else{const result=await Share.share({title:t('Nhẩm Nhanh · Đấu 1v1'),message:text});inviteEvent(result.action===Share.sharedAction?'invite_shared':'invite_cancel');}
  }catch(error){if((error as Error).name==='AbortError')inviteEvent('invite_cancel');else{inviteEvent('invite_failed');setNotice('Chưa sao chép được. Bạn có thể đọc mã phòng ở trên.');}}
 };
 return <View style={s.ticket}>
  <View style={s.ticketTop}><Text style={s.inviteTitle}>Mời bạn vào đấu</Text><Text style={s.sub}>Bạn bấm link là vào thẳng phòng này, không cần gõ mã.</Text></View>
  <View style={s.ticketBottom}><Text style={s.eyebrow}>MÃ PHÒNG</Text><Text selectable verbatim style={s.code}>{code}</Text>
   <Pressable accessibilityRole="button" onPress={()=>void share()} style={({pressed})=>[s.send,pressed&&{opacity:.8}]}><Text verbatim style={s.sendText}><Text style={{color:colors.highlighter}}>↗ </Text>{t('Gửi link mời')}</Text></Pressable>
   <View style={s.copyRow}>{(['link','code'] as const).map(kind=><Pressable key={kind} accessibilityRole="button" onPress={()=>void copy(kind)} style={({pressed})=>[s.copy,pressed&&{opacity:.8}]}><Text style={s.copyText}>{kind==='link'?'Sao chép link':'Sao chép mã'}</Text></Pressable>)}</View>
   {!!notice&&<Text accessibilityLiveRegion="polite" style={s.sub}>{notice}</Text>}
  </View>
 </View>;
}
export function RoomBeforeMatch({room,myId}:{room:RoomMsg;myId:string}){
 const me=room.players.find(p=>p.id===myId),other=room.players.find(p=>p.id!==myId),host=room.players[0]?.id===myId;
 useEffect(()=>{const key='view:'+room.code+':'+room.players[0]?.id+':'+other?.id+':'+room.pair?.total;if(once(key))trackEngagement('room_view','versus',{pairTotal:pairBucket(room.pair?.total??0),joinVia:other?.joinVia});},[room.code,myId,other?.id,room.pair?.total]);
 return <>
  <RoomHeading small={other?t('ĐẤU 1V1 · PHÒNG {code}',{code:formattedRoomCode(room.code)}):t('ĐẤU 1V1')} title={other?(host?t('✓ {name} đã vào phòng',{name:other.name}):t('Vào phòng rồi!')):t('Phòng của bạn')} accent={!other?'ai nhanh hơn?':!host?'chiến thôi':undefined} joined={!!other&&host}/>
  <RoomFaceoff me={me} other={other}/>
  {other?<RoomHistory pair={room.pair} myId={myId} otherId={other.id} myName={me?.name??''} otherName={other.name}/>:<RoomInvite room={room}/>}
 </>;
}
export function InviteEntry({code,name,auto,entering,error,errorCode,onNameChange,onJoin,onCancel,onCreate,onBack}:{code:string;name:string;auto:boolean;entering:boolean;error:string|null;errorCode?:InviteError;onNameChange:(name:string)=>void;onJoin:()=>void;onCancel:()=>void;onCreate:()=>void;onBack:()=>void}){
 const failed=!!error&&!entering,closed=failed&&!!errorCode&&['not_found','full','expired'].includes(errorCode);
 return <KeyboardScroll contentContainerStyle={s.entry} keyboardShouldPersistTaps="handled">
  <RoomHeading small={t('LỜI MỜI ĐẤU 1V1')} title={t(failed?'Không vào được phòng':'Bạn được rủ đấu nhẩm!')}/>
  <View style={[s.inviteTicket,failed?{backgroundColor:colors.gridMajor,transform:[]}:{transform:[{rotate:'-1.5deg'}]}]}>
   <View style={s.inviteCode}><View style={{flex:1}}><Text style={s.eyebrow}>PHÒNG</Text><Text verbatim style={[s.bigCode,failed&&{textDecorationLine:'line-through',textDecorationColor:colors.redPen}]}>{formattedRoomCode(code)}</Text></View>{!failed&&<View style={[s.vs,{position:'relative',left:0,top:0,marginLeft:0,flexShrink:0}]}><Text verbatim style={s.vsText}>VS</Text></View>}</View>
   <View style={s.inviteLower}>
    {failed?<><Text style={s.sub}>{closed?'Phòng đã đóng hoặc đã đủ 2 người. Nhắn bạn gửi link mới, hoặc tự tạo phòng và mời lại.':error}</Text>{closed&&<Text style={s.stamp}>ĐÃ ĐÓNG</Text>}</>:auto?<View style={s.joinAs}><Avatar name={name} mine/><Text style={s.joinName}>{t('Vào với tên {name}',{name})}</Text></View>:<View style={s.joinAs}><WebMotionView motionKey="host-waiting" frames={[{opacity:1},{opacity:.4},{opacity:1}]} options={{duration:1500,iterations:Infinity}}><View style={s.greenDot}/></WebMotionView><Text style={s.sub}>Người mời đang chờ trong phòng</Text></View>}
   </View>
  </View>
  {(!auto||failed)&&<><Text style={s.fieldLabel}>Tên của bạn</Text><TextInput {...nativeReturn('go',()=>{if(!entering&&name.trim())failed?onCreate():onJoin();})} accessibilityLabel={t('Tên của bạn')} style={s.input} value={name} maxLength={16} onChangeText={onNameChange} editable={!entering} autoCorrect={false} placeholder={t('Ví dụ: Huy')} placeholderTextColor={colors.inkSoft}/>{!failed&&<Text style={s.sub}>Hiện cho đối thủ trong phòng, tối đa 16 ký tự.</Text>}</>}
  {failed?<><Button label="Tạo phòng mới" disabled={!name.trim()} onPress={onCreate}/><Button label="Nhập mã phòng khác" variant="secondary" onPress={onCancel}/></>:auto||entering?<><View accessibilityLiveRegion="polite" style={s.joining}><WebMotionView motionKey="joining" frames={[{opacity:.4},{opacity:1},{opacity:.4}]} options={{duration:1000,iterations:Infinity}}><View style={s.inkDot}/></WebMotionView><Text style={s.joiningText}>Đang vào phòng…</Text></View><Button label="Hủy" variant="quiet" onPress={onCancel}/></>:<><Button label="Vào phòng →" disabled={!name.trim()} onPress={onJoin}/><Button label="Không vào phòng này? Tạo phòng khác" variant="quiet" onPress={onCancel}/></>}
  <Button label="Về màn hình chính" variant="quiet" onPress={onBack}/>
 </KeyboardScroll>;
}
const s=StyleSheet.create({
 heading:{marginTop:16,marginBottom:16,gap:7},eyebrow:{fontSize:11,fontWeight:'900',letterSpacing:1,color:colors.inkSoft},titleRow:{flexDirection:'row',alignItems:'center',gap:8},title:{fontSize:28,lineHeight:33,fontWeight:'900',letterSpacing:-.7,color:colors.ink},accent:{fontSize:17,fontWeight:'800',fontStyle:'italic',color:colors.redPen,transform:[{rotate:'-5deg'}]},
 faceoff:{flexDirection:'row',gap:48,position:'relative'},player:{flex:1,minWidth:0,borderWidth:2,borderColor:colors.ink,borderRadius:16,backgroundColor:colors.key,paddingVertical:12,paddingHorizontal:8,alignItems:'center',gap:7},avatar:{width:46,height:46,borderRadius:23,borderWidth:1.5,borderColor:colors.ink,alignItems:'center',justifyContent:'center'},avatarText:{fontSize:22,fontWeight:'900'},name:{fontSize:16,fontWeight:'800',color:colors.ink,maxWidth:'100%'},statusTag:{paddingVertical:3,paddingHorizontal:6,borderRadius:10,backgroundColor:colors.paper},status:{fontSize:10,lineHeight:14,fontWeight:'700',color:colors.inkSoft},vs:{position:'absolute',left:'50%',top:'35%',marginLeft:-19,width:38,height:38,borderRadius:19,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center',transform:[{rotate:'-8deg'}]},vsText:{fontSize:15,fontWeight:'900',color:colors.highlighter},
 ticket:{marginTop:18,borderWidth:2,borderRadius:18,borderColor:colors.ink,backgroundColor:colors.key,overflow:'hidden'},ticketTop:{padding:15,gap:7},inviteTitle:{fontSize:21,fontWeight:'900',color:colors.ink},sub:{fontSize:13,lineHeight:19,color:colors.inkSoft},ticketBottom:{borderTopWidth:1.5,borderStyle:'dashed',borderColor:colors.gridMajor,padding:15,gap:11},code:{fontSize:40,lineHeight:49,fontWeight:'900',letterSpacing:2,...num,color:colors.ink,backgroundColor:colors.highlighter,alignSelf:'flex-start',paddingHorizontal:9},send:{height:56,borderRadius:14,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},sendText:{fontSize:18,fontWeight:'800',color:colors.paper},copyRow:{flexDirection:'row',gap:8},copy:{flex:1,minHeight:44,borderWidth:1.5,borderColor:colors.ink,borderRadius:12,alignItems:'center',justifyContent:'center',paddingHorizontal:6},copyText:{fontSize:13,fontWeight:'800',color:colors.ink},
 history:{marginTop:16,padding:13,borderWidth:1.5,borderRadius:15,borderColor:colors.ink,backgroundColor:colors.key,gap:9},historyHead:{flexDirection:'row',justifyContent:'space-between',gap:4,alignItems:'center'},meta:{fontSize:10,color:colors.inkSoft},scoreRow:{flexDirection:'row',alignItems:'center',justifyContent:'center',paddingBottom:9,borderBottomWidth:1,borderColor:colors.gridMajor},scoreSide:{flex:1,alignItems:'center',minWidth:0},score:{fontSize:38,fontWeight:'900',color:colors.ink,...num},scoreName:{fontSize:12,color:colors.inkSoft,maxWidth:'100%'},dash:{fontSize:25,color:colors.gridMajor},recent:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:5,flexWrap:'wrap'},recentLabel:{fontSize:10,fontWeight:'700',color:colors.inkSoft},dots:{flexDirection:'row',gap:4},dot:{width:22,height:22,borderRadius:11,alignItems:'center',justifyContent:'center'},dotText:{fontSize:13,fontWeight:'900',color:colors.key},reminder:{fontSize:12,lineHeight:18,fontWeight:'800',color:colors.ink,backgroundColor:colors.highlighter,padding:8,borderRadius:7},emptyTitle:{fontSize:17,fontWeight:'800',color:colors.ink},
 entry:{flexGrow:1,paddingHorizontal:GRID,paddingBottom:16,gap:11},inviteTicket:{borderWidth:2,borderColor:colors.ink,borderRadius:18,backgroundColor:colors.highlighter,marginBottom:10},inviteCode:{padding:18,flexDirection:'row',alignItems:'center',gap:12},bigCode:{fontSize:38,fontWeight:'900',color:colors.ink,...num},inviteLower:{borderTopWidth:1.5,borderColor:colors.inkSoft,borderStyle:'dashed',padding:16,gap:10},joinAs:{flexDirection:'row',alignItems:'center',gap:10},joinName:{flex:1,fontSize:16,fontWeight:'800',color:colors.ink},greenDot:{width:10,height:10,borderRadius:5,backgroundColor:colors.tick},inkDot:{width:8,height:8,borderRadius:4,backgroundColor:colors.ink},fieldLabel:{fontSize:15,fontWeight:'700',color:colors.ink},input:{borderWidth:2,borderColor:colors.ink,borderRadius:12,padding:13,fontSize:18,color:colors.ink,backgroundColor:colors.key,minHeight:52},joining:{minHeight:54,borderWidth:2,borderColor:colors.ink,borderRadius:13,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10},joiningText:{fontSize:17,fontWeight:'800',color:colors.ink},stamp:{fontSize:22,fontWeight:'900',color:colors.redPen,alignSelf:'flex-end',borderWidth:3,borderColor:colors.redPen,padding:5,transform:[{rotate:'-8deg'}]},
});
