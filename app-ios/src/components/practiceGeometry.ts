import {questionFontSize,questionScale} from './questionTypography';
import {fitNativeQuestion,type QuestionFontPlatform} from './nativeQuestionFit';
export const isTabletWindow=(width:number,height:number,fine:boolean)=>!fine&&Math.min(width,height)>=700;
const clamp=(min:number,value:number,max:number)=>Math.max(min,Math.min(max,value));
/** Approved one-column prototype: one budget for every lesson on the same window.
 * height is the usable content window, after system safe areas. */
export function tabletBudget(width:number,height:number){
 const column=Math.min(720,width-96),k=Math.round(clamp(1.15,column/600,1.2)*100)/100;
 const header=60,top=Math.round(16*k*1.25)+29,hint=Math.round(14*k*1.3)+12,bottom=28;
 const available=height-header-top-hint-bottom;
 const key=Math.round(clamp(56,(available*.42-36)/4,88)),gap=12,digit=Math.round(key*.5);
 const question=Math.min(digit*2,104),slot=Math.round(question*.62),qa=Math.round(question*1.05+slot*1.25+18);
 const pad=key*4+gap*3,guide=Math.max(40,available-pad-qa);
 return {column,k,header,top,hint,bottom,key,gap,digit,question,slot,qa,pad,guide};
}
/** Native also fits the whole answer stack, never borrowing space from the pad. */
export function tabletQuestionGeometry(width:number,height:number,scale:number,em:number,skip:boolean,benchmark=false,native?:{text:string;platform:QuestionFontPlatform}){
 if(native){
  const maximum=Math.min(64*scale,Math.max(14,(height-(benchmark?76:100)-(skip?56:0))/2.05));
  const font=fitNativeQuestion(native.text,width-48,maximum,native.platform).font;
  return {font,slot:font*.62};
 }
 const font=Math.min(64*scale,Math.max(14,(height-(benchmark?76:100)-(skip?56:0))/2.05),width*.9/Math.max(1,em));
 return {font,slot:font*.62};
}
export function libraryGeometry(v:{w:number;h:number;fine:boolean;windowH?:number}){
 const tablet=isTabletWindow(v.w,v.windowH??v.h,v.fine),landscape=!tablet&&v.w>v.h&&v.h<600,desktop=v.fine&&v.w>=768;
 const budget=tabletBudget(v.w,v.h),scale=tablet?budget.question/64:questionScale(desktop,v.w>=1100);
 const free=landscape?v.h-50:v.h-360;
 return {tablet,landscape,desktop,scale,width:v.w,column:tablet?budget.column:v.w,k:budget.k,budget,
  question:tablet?budget.question:questionFontSize(free,scale,{width:v.w,height:v.h}),
  key:tablet?budget.key:Math.max(44,Math.min(64,Math.floor((landscape?v.h-160:v.h-340)/4))),
  slot:tablet?budget.slot:(v.h<640?34:48)*scale};
}
