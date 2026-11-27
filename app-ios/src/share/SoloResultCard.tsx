import {forwardRef} from 'react';
import Svg,{G,Rect,Path,Text} from 'react-native-svg';
import {t} from '../i18n/core';
import type {CardData} from './shareCard';

const C={paper:'#EEF2F7',grid:'#DCE4EE',major:'#C6D3E3',ink:'#1C2A4A',soft:'#5B6B8C',red:'#D6362F',hi:'#FFE45C'};
const fit=(text:string,size:number,width:number)=>Math.max(16,Math.min(size,width/(Math.max(1,[...text].reduce((sum,c)=>sum+(/[^\u0000-\u024f\u1e00-\u1eff]/.test(c)?1:.72),0)))));
/** Same paper, ink, title, score and statistics as the web card; no screenshot of private UI. */
export const SoloResultCard=forwardRef<Svg,{card:CardData}>(({card:d},ref)=>{
 const title=t(d.title),subline=t(d.subline),dare=t(d.dare),titleSize=fit(title,128,900);
 const nqWords=t(d.nq?.line??'').split(' '),cut=Math.ceil(nqWords.length/2),nqLines=nqWords.length>2?[nqWords.slice(0,cut).join(' '),nqWords.slice(cut).join(' ')]:[nqWords.join(' ')];
 return <Svg ref={ref} width={1080} height={1350} viewBox="0 0 1080 1350">
  <Rect width={1080} height={1350} fill={C.paper}/>
  {Array.from({length:31},(_,i)=><Path key={'h'+i} d={`M0 ${i*45}H1080`} stroke={i%5?C.grid:C.major} strokeWidth={2}/>)}
  {Array.from({length:25},(_,i)=><Path key={'v'+i} d={`M${i*45} 0V1350`} stroke={i%5?C.grid:C.major} strokeWidth={2}/>)}
  <Text x={90} y={150} fill={C.ink} fontFamily="Arial" fontWeight="900" fontSize={54}>{t('Nhẩm Nhanh')}</Text>
  <Text x={450} y={150} fill={C.red} fontFamily="Arial" fontWeight="700" fontSize={34}>7 × 8 = 56</Text>
  {d.nq&&<G transform="translate(680 174) rotate(3)">
   <Rect width={310} height={116} rx={20} fill={C.hi} stroke={C.ink} strokeWidth={6}/>
   <Text x={22} y={34} fill={C.soft} fontFamily="Arial" fontWeight="800" fontSize={fit(t('NQ · CHỈ SỐ NHẨM'),22,266)}>{t('NQ · CHỈ SỐ NHẨM')}</Text>
   <Text x={22} y={98} fill={C.ink} fontFamily="Arial" fontWeight="900" fontSize={68}>{d.nq.value}</Text>
   {nqLines.map((line,i)=><Text key={i} x={168} y={nqLines.length===1?90:76+i*28} fill={C.red} fontFamily="Arial" fontWeight="800" fontSize={Math.max(10,Math.min(26,125/(Math.max(1,line.length)*.62)))}>{line}</Text>)}
  </G>}
  <Text x={90} y={250} fill={C.soft} fontFamily="Arial" fontWeight="700" fontSize={36}>{t('DANH HIỆU')}</Text>
  {d.elite?<G transform="translate(100 450) rotate(-3)">
   <Rect x={-24} y={-titleSize+4} width={Math.min(948,[...title].length*titleSize*.72+48)} height={titleSize+44} rx={18} fill="none" stroke={C.red} strokeWidth={10}/>
   <Text y={0} fill={C.red} fontFamily="Arial" fontWeight="900" fontSize={titleSize}>{title}</Text>
  </G>:<G><Rect x={80} y={440-titleSize*.36} width={Math.min(920,[...title].length*titleSize*.72+20)} height={titleSize*.42} fill={C.hi}/><Text x={90} y={440} fill={C.ink} fontFamily="Arial" fontWeight="900" fontSize={titleSize}>{title}</Text></G>}
  <Text x={84} y={720} fill={C.ink} fontFamily="Arial" fontWeight="900" fontSize={fit(d.headline,210,900)}>{d.headline}</Text>
  <Text x={90} y={790} fill={C.soft} fontFamily="Arial" fontWeight="700" fontSize={fit(subline,44,900)}>{subline}</Text>
  <Path d="M90 840H990" stroke={C.ink} strokeWidth={5}/>
  {d.stats.slice(0,3).map(([key,value],i)=><G key={i}>
   <Text x={90} y={910+i*84} fill={C.soft} fontFamily="Arial" fontSize={fit(t(key),40,610)}>{t(key)}</Text>
   <Text x={990} y={910+i*84} textAnchor="end" fill={C.ink} fontFamily="Arial" fontWeight="800" fontSize={fit(t(value),44,260)}>{t(value)}</Text>
   <Path d={`M90 ${938+i*84}H990`} stroke={C.major} strokeWidth={2}/>
  </G>)}
  <Rect x={90} y={1135} width={900} height={150} rx={28} fill={C.ink}/>
  <Text x={130} y={1200} fill={C.paper} fontFamily="Arial" fontWeight="800" fontSize={fit(dare,46,820)}>{dare}</Text>
  <Text x={130} y={1253} fill={C.major} fontFamily="Arial" fontWeight="600" fontSize={fit(t(`Nhận thách đấu tại ${d.site}`),34,820)}>{t(`Nhận thách đấu tại ${d.site}`)}</Text>
 </Svg>;
});
