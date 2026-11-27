import Svg,{Path,Rect,Circle} from 'react-native-svg';
import {colors} from '../theme';
export function HHIcon({name,size=24,color=colors.ink}:{name:string;size?:number;color?:string}){
 return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
 {name==='arrow'?<Path d="M5 12h14m-6-6 6 6-6 6"/>:name==='back'?<Path d="m14 5-7 7 7 7"/>:name==='tick'?<Path d="m4 12 5 5L20 5"/>:name==='bolt'?<Path d="m14 2-9 12h7l-2 8 9-13h-7z"/>:name==='target'?<><Circle cx={12} cy={12} r={9}/><Circle cx={12} cy={12} r={5}/><Circle cx={12} cy={12} r={1}/></>:name==='lock'?<><Rect x={5} y={10} width={14} height={11} rx={2}/><Path d="M8 10V7a4 4 0 0 1 8 0v3"/></>:name==='book'?<><Path d="M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1Z"/><Path d="M12 5v15"/></>:name==='restart'?<><Path d="M4 9a8 8 0 1 1 0 7M4 3v6h6"/></>:name==='pen'?<><Path d="m4 20 1-6L17 2l5 5L10 19zM5 14l5 5M15 4l5 5"/></>:name==='award'?<><Rect x={3} y={3} width={18} height={14} rx={2}/><Path d="M7 7h10M7 11h5m2 4-1 7 4-2 4 2-1-7"/><Circle cx={17} cy={15} r={3}/></>:<Path d="M5 7 12 3l7 4v10l-7 4-7-4z"/>}
 </Svg>;
}
