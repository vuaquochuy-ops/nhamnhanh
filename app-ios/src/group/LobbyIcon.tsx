import Svg,{Path,Rect} from 'react-native-svg';
import {colors} from '../theme';
export function LobbyIcon({kind,color=colors.ink,size=18}:{kind:'link'|'share'|'qr'|'download';color?:string;size?:number}){return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
 {kind==='link'?<><Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><Path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></>:kind==='share'?<><Path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></>:kind==='download'?<Path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>:<><Rect x="4" y="4" width="6" height="6"/><Rect x="14" y="4" width="6" height="6"/><Rect x="4" y="14" width="6" height="6"/><Path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></>}
 </Svg>;}
