import {View, Animated, Easing, Platform, StyleSheet, useWindowDimensions} from 'react-native';
import {Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {useEffect, useMemo, useRef, useState} from 'react';

import {type VersusHeadline} from '../engine/versusResult';
import {colors} from '../theme';
import {useWebMotion} from './useWebMotion';
import {isOff} from '../debug';
import {scheduleResultCues} from './resultSounds';
import {NativeMotion, at, nativeReduceMotion, useNativeTween} from './useNativeMotion';
const WEB=Platform.OS==='web';
const seen=new Set<string>();

function Spark({id,index,color,height,nativeMotion}:{id:string;index:number;color:string;height:number;nativeMotion:boolean}) {
  const t=useRef(new Animated.Value(0)).current;
  const motion=useWebMotion(id,[{opacity:0,transform:'translateY(0) rotate(0deg)'},{opacity:0.7,offset:0.15},{opacity:0,transform:`translateY(${height+24}px) rotate(190deg)`}],{duration:850,delay:BUBBLE_AT+index*35,easing:'ease-out'});
  useEffect(()=>{if(WEB||!nativeMotion)return;const a=Animated.timing(t,{toValue:1,duration:850,delay:BUBBLE_AT+index*35,easing:Easing.out(Easing.quad),useNativeDriver:true});a.start();return()=>a.stop();},[id,nativeMotion,t,index]);
  return <Animated.View ref={motion} pointerEvents="none" style={{position:'absolute',left:`${8+index*13}%`,top:-15,width:5,height:11,borderRadius:1,backgroundColor:color,
    opacity:WEB?0:t.interpolate({inputRange:[0,0.15,1],outputRange:[0,0.7,0]}),
    ...(!WEB&&{transform:[{translateY:t.interpolate({inputRange:[0,1],outputRange:[0,height+24]})},{rotate:t.interpolate({inputRange:[0,1],outputRange:['0deg','190deg']})}]})}}/>;
}

/** Nhịp: tiếng thắng/thua phát ngay (~0,8s); avatar, bóng và chữ vào sau để âm không chồng nhau. */
const AVATAR_AT=450,BUBBLE_AT=620,WORDS_AT=800,WORD_STEP=80,MAX_CHUNKS=14;
const bare=(w:string)=>w.replace(/[.,!?:;…]+$/u,'');
const upper=(w:string)=>w.toLocaleUpperCase();
/** Tách câu thành cụm để bật từng nhịp; tên nhiều chữ giữ liền một cụm và được tô theo người thắng/người khác. */
function chunkHeadline(text:string,winner:string|undefined,others:string[]){
  const words=text.split(/\s+/).filter(Boolean),names=[...(winner?[{tokens:upper(winner).split(/\s+/),tone:'winner' as const}]:[]),...others.map(n=>({tokens:upper(n).split(/\s+/),tone:'other' as const}))].sort((a,b)=>b.tokens.length-a.tokens.length);
  const out:{text:string;tone:'winner'|'other'|null}[]=[];
  for(let i=0;i<words.length;){
    const hit=names.find(n=>n.tokens.every((tk,k)=>{const w=words[i+k];return w!==undefined&&upper(k===n.tokens.length-1?bare(w):w)===tk;}));
    if(hit&&hit.tokens.length>0){out.push({text:words.slice(i,i+hit.tokens.length).join(' '),tone:hit.tone});i+=hit.tokens.length;}
    else{out.push({text:words[i],tone:null});i++;}
  }
  // Câu dài gom cụm thường (không gom tên) để số khối chuyển động không quá MAX_CHUNKS.
  while(out.length>MAX_CHUNKS){let merged=false;for(let i=0;i<out.length-1&&out.length>MAX_CHUNKS;i++)if(!out[i].tone&&!out[i+1].tone){out.splice(i,2,{text:out[i].text+' '+out[i+1].text,tone:null});merged=true;}if(!merged)break;}
  return out;
}
function Word({word,tone,index,motionKey}:{word:string;tone:'winner'|'other'|null;index:number;motionKey:string|null}){
  const ref=useWebMotion<Text>(motionKey&&motionKey+':w'+index,[{opacity:0,transform:`translateY(14px) scale(.4) rotate(${index%2?9:-9}deg)`},{opacity:1,transform:'translateY(-3px) scale(1.12) rotate(0deg)',offset:.65},{opacity:1,transform:'translateY(0) scale(1) rotate(0deg)'}],{duration:340,delay:WORDS_AT+index*WORD_STEP,easing:'cubic-bezier(.3,1.4,.5,1)'});
  const v=useNativeTween(motionKey&&motionKey+':w'+index,{duration:340,delay:WORDS_AT+index*WORD_STEP,easing:'spring'});
  return <NativeMotion style={!WEB&&{opacity:at(v,[0,.65,1],[0,1,1]),transform:[{translateY:at(v,[0,.65,1],[14,-3,0])},{scale:at(v,[0,.65,1],[.4,1.12,1])},{rotate:at(v,[0,.65,1],[`${index%2?9:-9}deg`,'0deg','0deg'])}]}}>
    <Text ref={ref} verbatim style={[s.word,tone==='winner'&&s.wordWinner,tone==='other'&&s.wordOther]}>{word}</Text>
  </NativeMotion>;
}

/** Câu cà khịa hiện như lời người thắng nói ra: avatar bật lên, bóng thoại nở, chữ bật từng cụm. Chạy một lần theo resultId. */
export function VersusResultHero({resultId,headline,won,speaker,others=[]}:{resultId:string;headline:VersusHeadline;won:boolean;speaker?:string;others?:string[]}) {
  const [animate]=useState(()=>!seen.has(resultId)&&!isOff('fx'));
  const [sparkLive,setSparkLive]=useState(animate),[height,setHeight]=useState(200),[nativeMotion]=useState(()=>!WEB&&animate&&!nativeReduceMotion());
  const small=useWindowDimensions().width<768;
  const neutral=['cancelled','draw','all_dead'].includes(headline.id)||!speaker;
  const strong=headline.effect==='surge';
  const key=animate?resultId:null;
  // Dịch nguyên câu trước khi tách từ để bản tiếng Anh vẫn khớp catalog.
  const words=useMemo(()=>chunkHeadline(t(headline.text),neutral?undefined:speaker,neutral?[]:others),[headline.text,speaker,others.join('\u0000'),neutral]);

  const avatar=useWebMotion(key&&!neutral?key+':av':null,[{opacity:0,transform:'translateY(18px) scale(.5)'},{opacity:1,transform:'translateY(-4px) scale(1.1)',offset:.6},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:360,delay:AVATAR_AT,easing:'ease-out'});
  const nod=useWebMotion(key&&!neutral?key+':nod':null,[{transform:'rotate(0deg)'},{transform:'rotate(-12deg) translateY(-3px)'},{transform:'rotate(8deg)'},{transform:'rotate(-6deg) translateY(-2px)'},{transform:'rotate(0deg)'}],{duration:700,delay:WORDS_AT+words.length*WORD_STEP+150,easing:'ease-in-out'});
  const bubble=useWebMotion(key&&key+':bubble',[{opacity:0,transform:'scale(.15)'},{opacity:1,transform:`scale(${strong?1.07:1.04})`,offset:.65},{opacity:1,transform:'scale(1)'}],{duration:380,delay:neutral?AVATAR_AT:BUBBLE_AT,easing:'cubic-bezier(.3,1.5,.5,1)'});
  // Native chạy cùng nhịp bằng native driver: avatar bật, bóng nở từ góc đuôi, avatar gật sau khi nói xong.
  const avatarIn=useNativeTween(key&&!neutral?key+':av':null,{duration:360,delay:AVATAR_AT,easing:'easeOut'});
  const nodIn=useNativeTween(key&&!neutral?key+':nod':null,{duration:700,delay:WORDS_AT+words.length*WORD_STEP+150,easing:'inOut'});
  const bubbleIn=useNativeTween(key&&key+':bubble',{duration:380,delay:neutral?AVATAR_AT:BUBBLE_AT,easing:'pop'});

  const palette=useMemo(()=>Array.from({length:small?6:8},(_,i)=>neutral?[colors.ink,colors.highlighter][i%2]:won?[colors.highlighter,colors.tick,colors.redPen][i%3]:[colors.redPen,colors.highlighter][i%2]),[won,small,neutral]);
  useEffect(()=>{
    seen.add(resultId);if(seen.size>100)seen.delete(seen.values().next().value!);
    if(!animate)return;
    const timer=setTimeout(()=>setSparkLive(false),2200);
    const bubbleAt=neutral?AVATAR_AT:BUBBLE_AT;
    const cancelCues=scheduleResultCues([{at:bubbleAt,sound:'stamp',volume:.35},...words.map((_,i)=>({at:WORDS_AT+i*WORD_STEP,sound:'tick' as const,volume:.16,rate:1+i*.03})).filter((_,i)=>i%2===0)]);
    return()=>{clearTimeout(timer);cancelCues();};
  // eslint-disable-next-line react-hooks/exhaustive-deps -- lịch âm chỉ chốt một lần theo resultId
  },[resultId,animate]);
  const peak=strong?1.07:1.04;
  const nativePop=!WEB&&{transformOrigin:neutral?'center':'left bottom',opacity:at(bubbleIn,[0,.65,1],[0,1,1]),transform:[{scale:at(bubbleIn,[0,.65,1],[.15,peak,1])}]};
  const nativeAvatar=!WEB&&{opacity:at(avatarIn,[0,.6,1],[0,1,1]),transform:[{translateY:at(avatarIn,[0,.6,1],[18,-4,0])},{scale:at(avatarIn,[0,.6,1],[.5,1.1,1])}]};
  const nativeNod=!WEB&&{transform:[{translateY:at(nodIn,[0,.25,.5,.75,1],[0,-3,0,-2,0])},{rotate:at(nodIn,[0,.25,.5,.75,1],['0deg','-12deg','8deg','-6deg','0deg'])}]};
  const sparks=sparkLive&&(WEB||nativeMotion)&&won&&<View pointerEvents="none" style={StyleSheet.absoluteFill}>{palette.map((color,index)=><Spark key={index} id={resultId+':'+index} index={index} color={color} height={height} nativeMotion={nativeMotion}/>)}</View>;
  const text=<View style={s.words}>{words.map((w,i)=><Word key={i+w.text} word={w.text} index={i} motionKey={key} tone={w.tone}/>)}</View>;
  const detail=!!headline.detail&&<Text style={s.detail}>{headline.detail}</Text>;

  return <View accessibilityRole="header" onLayout={e=>setHeight(e.nativeEvent.layout.height)} style={[s.bubbleSlot,neutral&&{paddingLeft:0}]}>
    {!neutral&&<Animated.View ref={avatar} style={[s.speaker,nativeAvatar]}>
      <Animated.View ref={nod} style={[s.avatar,won&&s.avatarMe,nativeNod]}><Text verbatim style={s.avatarText}>{Array.from(speaker!.trim())[0]?.toLocaleUpperCase()??'?'}</Text></Animated.View>
      {won?<Text numberOfLines={1} style={s.speakerName}>Bạn</Text>:<Text verbatim numberOfLines={1} style={s.speakerName}>{speaker}</Text>}
    </Animated.View>}
    <Animated.View ref={bubble} style={[s.bubble,neutral&&s.bubbleNeutral,!WEB&&nativePop,WEB&&({transformOrigin:neutral?'center':'left bottom'} as object)]}>
      {!neutral&&<View style={s.tailBorder}/>}{!neutral&&<View style={s.tail}/>}
      {text}{detail}
    </Animated.View>
    {sparks}
  </View>;
}
const s=StyleSheet.create({
  bubbleSlot:{flexDirection:'row',alignItems:'flex-end',gap:14,paddingVertical:10,paddingRight:4},
  speaker:{width:58,alignItems:'center',gap:4,paddingBottom:2},
  avatar:{width:52,height:52,borderRadius:26,borderWidth:2.5,borderColor:colors.ink,backgroundColor:colors.key,alignItems:'center',justifyContent:'center'},
  avatarMe:{backgroundColor:colors.highlighter},
  avatarText:{fontSize:23,fontWeight:'900',color:colors.ink},
  speakerName:{fontSize:12,fontWeight:'800',color:colors.inkSoft,maxWidth:58},
  bubble:{flex:1,minWidth:0,position:'relative',paddingHorizontal:14,paddingVertical:13,borderWidth:2.5,borderColor:colors.ink,borderRadius:18,backgroundColor:colors.key},
  bubbleNeutral:{borderStyle:'dashed'},
  tailBorder:{position:'absolute',left:-13,bottom:14,width:0,height:0,borderTopWidth:9,borderBottomWidth:9,borderRightWidth:13,borderTopColor:'transparent',borderBottomColor:'transparent',borderRightColor:colors.ink},
  tail:{position:'absolute',left:-8,bottom:17,width:0,height:0,borderTopWidth:6,borderBottomWidth:6,borderRightWidth:9,borderTopColor:'transparent',borderBottomColor:'transparent',borderRightColor:colors.key},
  words:{flexDirection:'row',flexWrap:'wrap',columnGap:7,rowGap:0},
  word:{fontSize:26,lineHeight:33,fontWeight:'900',color:colors.ink},
  wordWinner:{color:colors.tick},
  wordOther:{color:colors.redPen},
  detail:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.inkSoft,marginTop:8},
});
