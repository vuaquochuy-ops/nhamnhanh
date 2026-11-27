import {Modal,StyleSheet,View} from 'react-native';
import {Text,Pressable} from '../i18n/ui';
import {colors} from '../theme';
import {BlockAds} from '../monetization/BlockAds';
export function AppLinkPrompt({visible,failed,onOpen,onClose,onRetry}:{visible:boolean;failed:boolean;onOpen:()=>void;onClose:()=>void;onRetry:()=>void}){
 return <Modal transparent visible={visible||failed} animationType="fade" onRequestClose={onClose}><BlockAds name="app_link"/><View style={s.overlay}><View accessibilityViewIsModal style={s.dialog}>
  <Text style={s.title}>{failed?'Chưa mở được liên kết':'Mở liên kết mới?'}</Text>
  <Text style={s.body}>{failed?'Kiểm tra kết nối rồi thử lại. Bạn vẫn có thể tiếp tục chơi.':'Bạn đang ở trong ván hoặc phòng chơi. Mở liên kết sẽ rời màn hiện tại.'}</Text>
  <Pressable accessibilityRole="button" onPress={failed?onRetry:onOpen} style={s.primary}><Text style={s.primaryText}>{failed?'Thử lại':'Mở liên kết'}</Text></Pressable>
  <Pressable accessibilityRole="button" onPress={onClose} style={s.secondary}><Text style={s.body}>Tiếp tục ở đây</Text></Pressable>
 </View></View></Modal>;
}
const s=StyleSheet.create({overlay:{flex:1,padding:24,backgroundColor:'rgba(28,42,74,.4)',alignItems:'center',justifyContent:'center'},dialog:{width:'100%',maxWidth:440,padding:24,gap:16,borderRadius:20,borderWidth:2,borderColor:colors.ink,backgroundColor:colors.paper},title:{fontSize:24,fontWeight:'800',color:colors.ink},body:{fontSize:16,lineHeight:23,color:colors.inkSoft},primary:{minHeight:48,borderRadius:12,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},primaryText:{fontSize:16,fontWeight:'700',color:colors.paper},secondary:{minHeight:44,alignItems:'center',justifyContent:'center'}});
