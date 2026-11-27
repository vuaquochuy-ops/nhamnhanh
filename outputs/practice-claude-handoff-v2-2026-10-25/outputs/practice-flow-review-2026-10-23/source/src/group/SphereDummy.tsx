import Svg,{Defs,RadialGradient,LinearGradient,Stop,G,Path,Ellipse,Circle,Polygon} from 'react-native-svg';
export const ROBES=['#3B315D','#28785F','#315C91','#B5683D','#763E68','#607845','#42527A'];
/** Hình người vẽ bằng vector, ánh sáng ba lớp; tư thế ngồi và rạp lưng hướng về ngai. */
export function DummyShapes({seated=false,robe='#17243B',prefix='dummy'}:{seated?:boolean;robe?:string;prefix?:string}){
 return <>
  <Defs>
   <RadialGradient id={prefix+'head'} cx="28%" cy="22%" r="80%"><Stop offset="0" stopColor="#F1F5F9"/><Stop offset=".25" stopColor="#CDD6E2"/><Stop offset=".58" stopColor="#94A3B8"/><Stop offset="1" stopColor="#334155"/></RadialGradient>
   <LinearGradient id={prefix+'cloth'} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={robe}/><Stop offset=".45" stopColor={robe}/><Stop offset="1" stopColor="#080D1A"/></LinearGradient>
  </Defs>
  {seated?<>
   <Path d="M-16 -37 Q0 -47 16 -37 L29 24 Q0 35 -29 24Z" fill={'url(#'+prefix+'cloth)'} stroke="#080D1A" strokeWidth="1.5"/>
   <Path d="M-11 -36 Q-20 -32 -25 -12 L-34 -9 L-32 -3 L-19 -5 L-6 -29 M11 -36 Q20 -32 25 -12 L34 -9 L32 -3 L19 -5 L6 -29" fill={robe} stroke="#667792" strokeWidth="1"/>
   <Path d="M-6 -2 Q-22 -3 -23 11 L-17 28 L-7 28 L-10 13 L-2 8 M6 -2 Q22 -3 23 11 L17 28 L7 28 L10 13 L2 8" fill="#26344B" stroke="#8493AA" strokeWidth="1.2"/><Path d="M-17 26 L-20 32 L-6 32 L-7 26 M17 26 L20 32 L6 32 L7 26" fill="#0E1729" stroke="#5F708A"/><Ellipse cx="-32" cy="-7" rx="4" ry="2.4" fill="#94A3B8"/><Ellipse cx="32" cy="-7" rx="4" ry="2.4" fill="#94A3B8"/>
   <Path d="M-6 -32 L-9 17 M5 -34 L10 18 M0 -22 L1 23" stroke="#8795B0" strokeWidth=".8" opacity=".36"/>
   <Circle cx="0" cy="-52" r="12" fill={'url(#'+prefix+'head)'} stroke="#111A2C" strokeWidth="1.3"/>
   <Ellipse cx="-4" cy="-58" rx="3.5" ry="1.8" fill="#F8FAFC" opacity=".55"/>
   <Path d="M-9 -48 Q0 -45 9 -48" fill="none" stroke="#26354B" strokeWidth="1.2" opacity=".7"/>
   <Polygon points="-13,-62 -15,-74 -6,-69 0,-79 6,-69 15,-74 13,-62" fill="#FFE45C" stroke="#8D7025" strokeWidth="1"/>
   <Path d="M-11 -64 H11" stroke="#FFF7BA" strokeWidth="1.4"/>
  </>:<>
   <Ellipse cx="0" cy="34" rx="38" ry="11" fill="#02050D" opacity=".7"/>
   <Path d="M-20 21 L-29 40 L-11 45 L-3 31 M20 21 L29 40 L11 45 L3 31" fill="#182238" stroke="#0A1120" strokeWidth="2"/>
   <Path d="M-17 0 Q-34 -1 -31 -13 L-19 -27 L-14 -23 L-25 -10 L-17 -4 M17 0 Q34 -1 31 -13 L19 -27 L14 -23 L25 -10 L17 -4" fill="#8996A8" stroke="#111A2C" strokeWidth="1.5"/>
   <Ellipse cx="-30" cy="-11" rx="5" ry="3" fill="#A7B4C7"/><Ellipse cx="30" cy="-11" rx="5" ry="3" fill="#A7B4C7"/>
   <Ellipse cx="0" cy="-24" rx="12" ry="9" fill={'url(#'+prefix+'head)'} stroke="#111A2C" strokeWidth="1.5"/>
   <Ellipse cx="-4" cy="-28" rx="4" ry="1.8" fill="#E2E8F0" opacity=".48"/>
   <Path d="M-26 22 Q-32 3 -16 -12 Q0 -32 16 -12 Q32 3 26 22 Q0 40 -26 22Z" fill={'url(#'+prefix+'cloth)'} stroke="#0A1120" strokeWidth="2"/>
   <Path d="M-22 12 Q-13 -8 0 -13 Q13 -8 22 12 M-22 25 Q0 14 22 25 M-8 -11 L-12 20 M8 -11 L12 20" fill="none" stroke="#DDE5F2" strokeWidth="1" opacity=".24"/>
  </>}
 </>;
}
export function SphereDummy({seated=false,robe,prefix,style}:{seated?:boolean;robe?:string;prefix:string;style?:object}){
 return <Svg style={style} width="100%" height="100%" viewBox={seated?'-42 -82 84 118':'-40 -36 80 94'}><DummyShapes seated={seated} robe={robe} prefix={prefix}/></Svg>;
}
