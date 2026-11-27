import { SvgText as T } from '../i18n/ui';
import {forwardRef} from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Ellipse, Polygon, G, TSpan } from 'react-native-svg';
import type {GroupSessionFinal} from '../engine/groupSession';
import {DummyShapes,ROBES} from './SphereDummy';
import {Stone} from './ThroneStage';
export const victoryCardHeight=(final:GroupSessionFinal)=>1160+Math.ceil(final.standings.length/2)*48;
/** Ảnh tự chứa: tên và điểm lấy từ bản chốt, không chụp dữ liệu trận đang chạy. */
export const SessionVictoryCard=forwardRef<Svg,{final:GroupSessionFinal;myId:string;roomUrl?:string}>(({final,myId,roomUrl},ref)=>{
 const leaders=final.standings.filter(p=>final.leaders.includes(p.id)).slice(0,8),bows=final.standings.filter(p=>!final.leaders.includes(p.id)).slice(0,8-leaders.length),height=victoryCardHeight(final);
 return <Svg ref={ref} width={1200} height={height} viewBox={`0 0 1200 ${height}`}>
  <Defs><LinearGradient id="stone"><Stop stopColor="#6D829B"/><Stop offset="1" stopColor="#172338"/></LinearGradient><RadialGradient id="cardfloor"><Stop stopColor="#293F5D"/><Stop offset="1" stopColor="#080D1A"/></RadialGradient></Defs>
  <Rect width="1200" height={height} fill="#080D1A"/>
  <Polygon points="570,0 630,0 1130,780 70,780" fill="#60A5FA" opacity=".12"/>
  <Ellipse cx="600" cy="750" rx="560" ry="185" fill="url(#cardfloor)" stroke="#344C6B"/>
  {[.3,.5,.7,.9].map(n=><Ellipse key={n} cx="600" cy="750" rx={560*n} ry={185*n} fill="none" stroke="#829BB8" opacity=".15"/>)}
  {leaders.map((p,i)=>{const cols=Math.min(4,leaders.length),single=leaders.length===1,x=single?600:600+(i%cols-(cols-1)/2)*1060/cols,y=single?535:300+Math.floor(i/cols)*300,scale=single?5:leaders.length<=2?3.6:leaders.length>4?1.8:2.2;return <G key={p.id}>
   <Stone x={x} y={y+80} scale={scale/3.8}/><G transform={`translate(${x} ${y}) scale(${scale})`}><DummyShapes seated prefix={'cardking'+i}/></G>
   <T fontFamily="Arial" x={x} y={single?80:y-200} textAnchor="middle" fill="#FFE45C" fontSize={single?32:22} fontWeight="900">#1 · <TSpan>{p.name}</TSpan></T>
   <T fontFamily="Arial" x={x} y={single?115:y-172} textAnchor="middle" fill="#C5D3E7" fontSize="20">{p.points} ĐIỂM{p.id===myId?' · BẠN ĐÓ!':''}</T>
  </G>;})}
  {bows.map((p,i)=>{const t=bows.length===1?0:(i/(bows.length-1)-.5)*2,x=600+t*480,y=710+(1-t*t)*80;return <G key={p.id}>
   <G transform={`translate(${x} ${y}) scale(1.32 .99)`}><DummyShapes robe={ROBES[i]} prefix={'cardbow'+i}/></G>
   <T fontFamily="Arial" x={x} y={y+92} textAnchor="middle" fill="#E2E8F0" fontSize="18" fontWeight="700">#{p.rank} · <TSpan>{p.name}</TSpan></T>
   {p.id===myId&&<T fontFamily="Arial" x={x} y={y+115} textAnchor="middle" fill="#F66076" fontSize="16" fontWeight="900">BẠN ĐÓ!</T>}
  </G>;})}
  <T fontFamily="Arial" x="604" y="969" textAnchor="middle" fill="#D6362F" fontSize="62" fontWeight="900">{leaders.length===final.standings.length?'ĐỒNG VƯƠNG CỦA HỘI':'TẤT CẢ QUỲ XUỐNG'}</T>
  <T fontFamily="Arial" x="600" y="965" textAnchor="middle" fill="#FFFFFF" stroke="#02050D" strokeWidth="2" fontSize="62" fontWeight="900">{leaders.length===final.standings.length?'ĐỒNG VƯƠNG CỦA HỘI':'TẤT CẢ QUỲ XUỐNG'}</T>
  <Rect x="120" y="990" width="960" height="53" rx="4" fill="#FFE45C"/>
  <T fontFamily="Arial" x="600" y="1026" textAnchor="middle" fill="#1C2A4A" fontSize="27" fontWeight="900">NHẨM NHANH · CHỐT BUỔI {final.rounds} VÁN</T>
  {final.standings.map((p,i)=><T fontFamily="Arial" key={p.id} x={i%2?650:90} y={1090+Math.floor(i/2)*48} fill={p.rank===1?'#FFE45C':'#CFDAE9'} fontSize="24" fontWeight="700">#{p.rank} <TSpan>{p.name}</TSpan> · {p.points}đ{p.id===myId?' ★':''}</T>)}
  <T fontFamily="Arial" x="600" y={height-36} textAnchor="middle" fill="#91A6C3" fontSize="20">{roomUrl?`Vào hội: ${roomUrl}`:'nham-nhanh.vercel.app · Ai không phục, hẹn buổi sau!'}</T>
 </Svg>;
});
