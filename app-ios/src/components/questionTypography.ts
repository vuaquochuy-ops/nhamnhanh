/** Chuẩn hiện hành của Cháy Não, Nước Rút và Leo tháp, dùng chung mọi chế độ. */
export function questionScale(desktop:boolean,roomy:boolean){return desktop?(roomy?1.9:1.6):1;}
export function questionFontSize(height:number,scale=1,viewport?:{width:number;height:number}){
 // HUD nhiều hơn không được tự làm chữ nhỏ hơn chuẩn chơi đơn trên cùng màn hình.
 const reference=viewport?viewport.height-(viewport.width>viewport.height?50:360):0;
 height=Math.max(height,reference);
 const compact=scale===1&&height>0&&height<290;
 return (compact&&height<195?38:compact?48:64)*scale;
}

/** Native solo gives the question priority over decorative HUD space. Long text still fits its width. */
export function nativeQuestionFontSize(height:number,viewport:{width:number;height:number}){
 const web=questionFontSize(height,1,viewport);
 const target=Math.min(viewport.width,viewport.height)>=700?96:viewport.height>=700?72:64;
 return Math.max(web,target);
}
