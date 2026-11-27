import {StyleSheet,View} from 'react-native';
import {Pressable,Text} from '../i18n/ui';
import {colors} from '../theme';

/** A secondary destination under the solo modes, using the same content edges. */
export function PracticeEntry({onPress}:{onPress:()=>void}){
 return <Pressable nativeID="practice-entry" accessibilityRole="button" accessibilityLabel="Góc luyện tập" onPress={onPress}
  style={({pressed})=>[styles.entry,pressed&&styles.pressed]}>
  <View style={styles.icon}><Text style={styles.symbol}>↗</Text></View>
  <View style={styles.copy}><Text style={styles.title}>Góc luyện tập</Text><Text style={styles.description}>Luyện từ những ván đã chơi</Text></View>
  <Text style={styles.arrow}>→</Text>
 </Pressable>;
}
const styles=StyleSheet.create({
 entry:{marginTop:16,marginBottom:8,padding:16,minHeight:80,borderWidth:1,borderColor:colors.gridMajor,borderRadius:14,backgroundColor:'white',flexDirection:'row',alignItems:'center',gap:12,alignSelf:'stretch'},
 pressed:{backgroundColor:colors.keyPressed},icon:{width:36,height:36,borderRadius:10,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center'},symbol:{fontSize:22,fontWeight:'800',color:colors.ink},copy:{flex:1,minWidth:0},title:{fontSize:18,lineHeight:24,fontWeight:'800',color:colors.ink},description:{fontSize:13,lineHeight:19,color:colors.inkSoft,marginTop:2},arrow:{fontSize:22,lineHeight:28,color:colors.inkSoft}
});
