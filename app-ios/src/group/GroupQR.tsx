import {useMemo} from 'react';
import Svg,{Path,Rect} from 'react-native-svg';
import qrcode from 'qrcode-generator';
import {t} from '../i18n/core';
import {colors} from '../theme';
export function GroupQR({value,size=240}:{value:string;size?:number}){
 const matrix=useMemo(()=>{const qr=qrcode(0,'M');qr.addData(value);qr.make();let d='';for(let y=0;y<qr.getModuleCount();y++)for(let x=0;x<qr.getModuleCount();x++)if(qr.isDark(y,x))d+=`M${x+4},${y+4}h1v1h-1z`;return {d,n:qr.getModuleCount()+8};},[value]);
 return <Svg accessible accessibilityLabel={t('Mã QR vào phòng nhóm')} width={size} height={size} viewBox={`0 0 ${matrix.n} ${matrix.n}`}><Rect width={matrix.n} height={matrix.n} fill="white"/><Path d={matrix.d} fill={colors.ink}/></Svg>;
}
