/** Kích thước vùng 1v1 chỉ phụ thuộc khung được cấp, không phụ thuộc câu/combo/câu phạt. */
export function fixedBoardLayout(height:number,font=64){
 const h=height>0?height:240;
 let meta=h<160?0:h<240?24:32;
 let feedback=h<160?24:h<240?28:38;
 let speed=font>64?52:38;
 let answer=Math.max(24,Math.min(60,h*0.2));
 const bottom=4,line=Math.ceil(font*1.2);
 // Giữ một dòng phép tính đúng chuẩn; thu khoảng phụ trước khi chạm tới chữ.
 let deficit=Math.max(0,line+feedback+meta+speed+answer+bottom-h);
 for(const key of ['answer','feedback','meta','speed'] as const){
  const value={meta,answer,speed,feedback}[key],floor=key==='meta'?0:key==='answer'?24:key==='speed'?38:20;
  const cut=key==='meta'&&deficit>0?value:Math.min(deficit,Math.max(0,value-floor));deficit=Math.max(0,deficit-cut);
  if(key==='meta')meta-=cut;else if(key==='answer')answer-=cut;else if(key==='speed')speed-=cut;else feedback-=cut;
 }
 const question=Math.max(line,h-feedback-meta-speed-answer-bottom);
 return {meta,feedback,speed,answer,question,bottom};
}
