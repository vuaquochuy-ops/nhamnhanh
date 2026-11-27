import {StyleSheet} from 'react-native';
import {colors,GRID} from '../theme';
/** Geometry shared by real solo games and practice; content may differ, proportions may not. */
export const mobileSoloLayout=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.paper},
 safe:{flex:1},
 topBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:8,height:GRID*2},
 trackWrap:{marginHorizontal:20},
});
export const desktopSoloLayout=StyleSheet.create({
 root:{flex:1,paddingVertical:20},
 top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',height:40},
 main:{flex:1,flexDirection:'row',alignItems:'center',gap:32},
 center:{flex:1,alignSelf:'stretch'},
 legend:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,paddingTop:12},
});
