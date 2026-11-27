import {PracticeColumn} from '../components/practiceTablet';
import {StyleSheet,View} from 'react-native';
import {Pressable} from '../i18n/ui';
import {PracticeText as Text} from '../components/practiceTablet';
import {MODES,type ModeId} from '../engine/modes';
import type {ModeIdOrAll} from './assessment';
import {colors} from '../theme';
import {t} from '../i18n/core';

const descriptions:Record<ModeId,string>={sprint:'20 câu · nhẩm nhanh về đích',blitz:'60 giây · giữ nhịp và combo',zen:'3 tim · leo tầng, hạ trùm'};
export function PracticeWelcome({scope,hasOtherModes,onPlay,onAll,returning=false,unavailable=false}:{returning?:boolean;unavailable?:boolean;scope:ModeIdOrAll;hasOtherModes:boolean;onPlay:(mode:ModeId)=>void;onAll:()=>void}){
 const modes:ModeId[]=scope==='all'?['sprint','blitz','zen']:[scope];
 return <PracticeColumn style={styles.root}>
  <View style={styles.intro}>
   <View style={styles.badge}><View style={styles.dot}/><Text style={styles.badgeText}>CHƠI TRƯỚC · LUYỆN SAU</Text></View>
   <Text style={[styles.title,hasOtherModes&&styles.titleCompact]}>{unavailable?'Chưa đọc được lịch sử':returning?'Chơi thêm một ván để cập nhật':scope==='all'?'Chơi một ván trước':t('Chơi một ván {mode} trước',{mode:t(MODES[scope].name)})}</Text>
   <Text style={styles.body}>{unavailable?'Bạn vẫn có thể vào chơi. Hãy thử tải lại lịch sử để xem gợi ý từ những ván cũ.':returning?'Đã tìm thấy lịch sử chơi, nhưng chưa có lỗi gần đây đủ chi tiết để đề xuất bài luyện. Chơi thêm một ván sẽ giúp cập nhật gợi ý.':'Chơi một ván để tìm chỗ vướng. Sau đó, bài luyện sẽ dựa trên những câu bạn vừa gặp.'}</Text>
  </View>
  <View style={styles.modes}>{modes.map(mode=><Pressable key={mode} accessibilityRole="button" accessibilityLabel={t('Chơi {0}',{0:t(MODES[mode].name)})}
   onPress={()=>onPlay(mode)} style={({pressed})=>[styles.mode,pressed&&styles.pressed]}>
   <View style={styles.modeCopy}><Text style={styles.modeName}>{MODES[mode].name}</Text><Text style={styles.meta}>{descriptions[mode]}</Text></View>
   <View style={[styles.play,mode==='sprint'&&styles.highlight]}><Text style={styles.arrow}>→</Text></View>
  </Pressable>)}</View>
  <View style={styles.note}><Text style={styles.noteTitle}>Chơi xong, luyện đúng chỗ vướng</Text><Text style={styles.noteBody}>Ngay màn kết quả, bạn có thể xem lại câu vừa gặp và luyện số mới cùng dạng.</Text></View>
  {hasOtherModes&&<Pressable accessibilityRole="button" onPress={onAll} style={styles.link}><Text style={styles.linkText}>Xem gợi ý từ chế độ đã chơi →</Text></Pressable>}
 </PracticeColumn>;
}
const styles=StyleSheet.create({
 root:{gap:20},intro:{gap:10},badge:{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:7},dot:{width:7,height:7,borderRadius:4,backgroundColor:colors.inkSoft},badgeText:{fontSize:11,lineHeight:16,fontWeight:'800',letterSpacing:.6,color:colors.inkSoft},
 title:{fontSize:26,lineHeight:33,letterSpacing:-.5,fontWeight:'900',color:colors.ink},titleCompact:{fontSize:20,lineHeight:27},body:{fontSize:15,lineHeight:23,color:colors.inkSoft},modes:{gap:10},mode:{minHeight:88,padding:16,backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:14,flexDirection:'row',alignItems:'center',gap:12},pressed:{backgroundColor:colors.keyPressed},modeCopy:{flex:1,minWidth:0},modeName:{fontSize:19,lineHeight:26,fontWeight:'800',color:colors.ink},meta:{fontSize:13,lineHeight:20,color:colors.inkSoft,marginTop:4},play:{width:36,height:36,borderRadius:10,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center'},highlight:{backgroundColor:colors.highlighter},arrow:{fontSize:23,lineHeight:28,fontWeight:'700',color:colors.ink},note:{paddingLeft:14,borderLeftWidth:3,borderColor:colors.gridMajor,gap:4},noteTitle:{fontSize:14,lineHeight:21,fontWeight:'700',color:colors.ink},noteBody:{fontSize:13,lineHeight:21,color:colors.inkSoft},link:{minHeight:44,justifyContent:'center'},linkText:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.ink}
});
