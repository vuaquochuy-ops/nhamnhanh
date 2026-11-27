import {Platform,StyleSheet,useWindowDimensions,type TextProps} from 'react-native';
import {isTabletWindow,tabletBudget} from './practiceGeometry';
/** Current window classification; phones and narrow multitasking windows stay unchanged. */
export function useIsTablet(){
 const {width,height}=useWindowDimensions();
 const fine=Platform.OS==='web'&&typeof window!=='undefined'&&!!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
 return isTabletWindow(width,height,fine);
}

export function usePracticeTextStyle(style:TextProps['style']){
 const {width,height}=useWindowDimensions(),tablet=useIsTablet();if(!tablet)return style;
 const {k}=tabletBudget(width,height-44);
 const flat=StyleSheet.flatten(style);
 return flat?[style,{...(typeof flat.fontSize==='number'?{fontSize:flat.fontSize*k}:{}),...(typeof flat.lineHeight==='number'?{lineHeight:flat.lineHeight*k}:{})}]:style;
}

/** Presentation only, opt-in for practice; solo game geometry stays unchanged. */
export function practiceTabletGeometry(width:number,height:number,enabled:boolean,safeHeight=44){
 const budget=tabletBudget(width,height-safeHeight);
 return {...budget,enabled,short:width>height&&height<900,width:budget.column,questionScale:budget.question/64};
}
export function usePracticeTablet(){const {width,height}=useWindowDimensions();return practiceTabletGeometry(width,height,useIsTablet());}
