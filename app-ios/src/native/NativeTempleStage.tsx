import type {ReactNode} from 'react';
import { View } from 'react-native';
import {t} from '../i18n/core';
import { Text, View as CopyView } from '../i18n/ui';
import { Platform, StyleSheet } from 'react-native';
import Svg,{Circle,Defs,Ellipse,G,LinearGradient,Path,Polygon,RadialGradient,Rect,Stop} from 'react-native-svg';
import type {Leader} from '../account/api';
import {nativeColors} from './NativeChrome';

/** Static native vectors: no render-loop, audio or timers compete with gameplay. */
/** badge: hình nhỏ trên tên mỗi người ở bục (Đấu hạng: huy hiệu bậc). */
export function NativeTempleStage({rows=[],personal=false,name,formatValue,owner,showTier=false,badge}:{rows?:Leader[];personal?:boolean;name?:string;formatValue:(value:number)=>string;owner?:string;showTier?:boolean;badge?:(row:Leader)=>ReactNode}){
 const positions=[{x:180,y:98,scale:1.1,row:rows[0]},{x:65,y:164,scale:.65,row:rows[1]},{x:295,y:174,scale:.6,row:rows[2]}];
 return <CopyView style={s.stage} accessibilityLabel={personal?'Tượng cầu xám trong điện vinh danh cá nhân':'Đền Hy Lạp về đêm, vinh danh các vị trí đầu'}>
  <Svg width="100%" height={280} viewBox="0 0 360 280" accessible={false}>
   <Defs><LinearGradient id="nativeStone" x1="0" x2="1"><Stop offset="0" stopColor="#56657C"/><Stop offset=".4" stopColor="#BBC5D3"/><Stop offset="1" stopColor="#40526F"/></LinearGradient><LinearGradient id="nativeRobe" x1="0" y1="0" x2="1" y2=".8"><Stop offset="0" stopColor="#D0D6DF"/><Stop offset="1" stopColor="#54657F"/></LinearGradient><RadialGradient id="nativeSphere" cx="30%" cy="25%" rx="70%" ry="70%"><Stop offset="0" stopColor="#F0F3F9"/><Stop offset=".45" stopColor="#A7B3C6"/><Stop offset="1" stopColor="#364967"/></RadialGradient><LinearGradient id="nativeBeam" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#C8DEFF" stopOpacity={.18}/><Stop offset="1" stopColor="#C8DEFF" stopOpacity={0}/></LinearGradient></Defs>
   <Polygon points="169,0 191,0 300,264 60,264" fill="url(#nativeBeam)"/>
   <Circle cx={92} cy={30} r={1} fill={nativeColors.gold}/><Circle cx={284} cy={9} r={1} fill={nativeColors.gold}/><Circle cx={36} cy={109} r={.8} fill={nativeColors.gold}/>
   <Polygon points="26,65 180,12 334,65 334,78 26,78" fill="url(#nativeStone)"/>
   <Path d="M34 64 180 23 326 64" fill="none" stroke="#CCD3DE" strokeOpacity={.3} strokeWidth={1}/>
   <Path d="M171 54c-8-13-20 11-7 10 8 0 12-16 20-11 9 5-1 18-8 9Z" fill="none" stroke={nativeColors.gold} strokeWidth={2}/>
   {[45,87,251,293].map((x,i)=><G key={x} opacity={i===1||i===2?.45:1}><Rect x={x} y={83} width={23} height={155} fill="url(#nativeStone)"/>{[4,10,16].map(dx=><Rect key={dx} x={x+dx} y={86} width={1.5} height={148} fill="#293B58" opacity={.65}/>)}<Rect x={x-6} y={76} width={35} height={10} fill="#A3B0C3"/><Rect x={x-3} y={86} width={29} height={5} fill="#4F627E"/><Rect x={x-6} y={237} width={35} height={10} fill="url(#nativeStone)"/></G>)}
   <Ellipse cx={180} cy={269} rx={173} ry={18} fill="#293A5428"/>{[0,1,2].map(i=><Ellipse key={i} cx={180} cy={269} rx={175-i*30} ry={19-i*3} fill="none" stroke="#8EA5C3" strokeWidth={.6} opacity={.15}/>)}
   <Path d="M43 243h274v7H43Zm-9 10h292v6H34Zm-9 9h310v5H25Z" fill="url(#nativeStone)"/>
   {positions.filter((_,i)=>!personal||i===0).map(({x,y,scale,row},i)=><G key={i} transform={`translate(${x} ${y}) scale(${scale})`} opacity={personal||row?1:.35}>
    {i===0&&<><Circle cx={0} cy={25} r={35} fill="none" stroke={nativeColors.gold} strokeOpacity={.28}/><Path d="m-15-12 6 9 9-12 9 12 6-9-3 18h-24Z" fill={nativeColors.gold}/></>}
    <Circle cx={0} cy={28} r={23} fill="url(#nativeSphere)" stroke="#52637D" strokeWidth={1}/>
    <Path d="M-13 50Q0 43 13 50L26 101H-26Z" fill="url(#nativeRobe)"/>
    {[-14,-6,4,14].map((dx,j)=><Path key={j} d={`M${dx} 54 ${dx*1.5} 99`} stroke="#344864" strokeWidth={2} opacity={.4}/>)}
    <Path d="m-6 49 13 3-21 46-10-2Z" fill={i===0?nativeColors.gold:'#C4CEDB'} opacity={.8}/>
    <Rect x={-32} y={101} width={64} height={13} fill="url(#nativeStone)"/>
    <Rect x={-36} y={114} width={72} height={7} fill="#40516C"/>
   </G>)}
  </Svg>
  {personal?<Text verbatim style={s.personalName}>{name??t('Bạn')}</Text>:<View style={s.names}>{[1,0,2].map(i=>{const row=rows[i];return <View key={i} style={s.person}>{row&&badge?.(row)}<Text style={[s.rank,i===0&&{color:nativeColors.gold}]}>{row?`#${row.rank??i+1}`:'—'}</Text><Text verbatim numberOfLines={2} style={[s.name,i===0&&{color:nativeColors.gold}]}>{row?.name??t('Chờ cao thủ')}</Text>{row&&row.id===owner&&<Text style={s.you}>BẠN ĐÓ!</Text>}<Text style={s.score}>{row&&showTier&&'tier' in row?`B${row.tier} · `:''}{row?formatValue(row.value):'Chưa có thành tích'}{row&&showTier&&'tier' in row&&row.tier===1&&row.rank===1?' 👑':''}</Text></View>;})}</View>}
 </CopyView>;
}
const s=StyleSheet.create({stage:{marginHorizontal:-8,marginTop:3},names:{flexDirection:'row',gap:5,marginTop:-1},person:{flex:1,minWidth:0,alignItems:'center',gap:3},rank:{fontSize:11,color:nativeColors.muted},name:{fontSize:12,lineHeight:16,color:'#E7E5E0',fontWeight:'600',textAlign:'center'},score:{fontSize:11,color:nativeColors.muted,textAlign:'center'},you:{fontSize:10,fontWeight:'900',color:'#FF827B',transform:[{rotate:'-3deg'}]},personalName:{fontFamily:Platform.OS==='ios'?'Times New Roman':'serif',fontSize:20,color:nativeColors.gold,textAlign:'center',marginTop:-22,marginBottom:10}});
