import {useEffect} from 'react';
import {nativeSixSeven} from './SixSevenNative';
/** Cùng port/đồng hồ của web; không chờ bridge trong lúc chấm đáp án. */
export function useSixSeven(){
 useEffect(()=>()=>nativeSixSeven.release(),[]);
 return nativeSixSeven.port;
}
