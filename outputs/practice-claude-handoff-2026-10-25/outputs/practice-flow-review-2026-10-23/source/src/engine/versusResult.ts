/** Lời cà khịa được server chọn một lần, dùng chung cho hai màn kết quả. */
export type VersusCause = 'finish' | 'leave' | 'disconnect' | 'cancelled';
export interface VersusHeadline {
  id: string; text: string; detail?: string;
  effect: 'stamp' | 'burst' | 'surge';
  winnerCta: string; loserCta: string;
}
export function versusHeadline(o: { winner: string; loser: string; cause: VersusCause; gap?: number;
  draw?:boolean;combatGap?:number;combatComeback?:boolean;reversed?: boolean; streak?: number; brokenStreak?: number; winless?: boolean; total?: number }): VersusHeadline {
  const w=o.winner.toUpperCase(), l=o.loser.toUpperCase();
  let id='current', text=`${l} NGU HƠN ${w}`, effect:VersusHeadline['effect']='stamp';
  let winnerCta=`Cho ${o.loser} gỡ`, loserCta='Gỡ lại ngay';
  if(o.draw&&o.cause==='finish'){id='draw';text='CẢ HAI CÙNG GỤC. AI CŨNG CHƯA CHỊU THUA.';effect='burst';winnerCta=loserCta='Phân cao thấp';}
  else if(o.combatComeback&&o.cause==='finish'){id='combat-comeback';text=`${l}, HẾT CƯỜI CHƯA? ${w} SỐNG DẬY RỒI.`;effect='surge';}
  else if(o.combatGap!==undefined&&o.cause==='finish'){id=o.combatGap<=16?'combat-close':o.combatGap>=72?'combat-dominant':'combat-win';text=o.combatGap<=16?`${w} CÒN THỞ. ${l} THÌ KHÔNG.`:o.combatGap>=72?`${l}, ĐANG ĐẤU HAY LÀM BAO CÁT CHO ${w}?`:`${l}, HẾT GIỜ ĐỨNG LỚP. ${w} LÊN.`;effect=o.combatGap<=16?'surge':'burst';}
  else if(o.cause==='cancelled') { id='cancelled';text='KÈO NÀY CHƯA XỬ XONG.';winnerCta=loserCta='Đấu lại'; }
  else if(o.cause==='leave') {id='leave';text=`${l} CHUỒN RỒI. ${w} NHẬN LUÔN TRẬN NÀY.`;effect='burst';}
  else if(o.cause==='disconnect') {id='disconnect';text=`${w} THẮNG TRẬN NÀY. ${l} ĐI TÌM SÓNG ĐÃ.`;}
  else if(o.gap!==undefined) {
    if(o.gap<0) {
      id=o.gap===-1?'catching-up':'comeback';
      text=o.gap===-1?`${l}, ${w} SẮP ĐUỔI KỊP RỒI ĐẤY.`:`${l}, ${w} KHÔNG CHỊU LÀM BAO CÁT NỮA.`;
      winnerCta='Đòi nợ tiếp';loserCta='Giữ ngôi';effect='burst';
    } else if(o.gap===0) {id='tied';text=`${l}, HẾT DẪN RỒI NHÉ.`;winnerCta=loserCta='Phân cao thấp';effect='burst';}
    else if(o.reversed) {id='reversal';text=`${l}, HẾT CƯỜI CHƯA? ${w} LẬT KÈO RỒI.`;effect='surge';}
    else if(o.gap===1) id='lead-1';
    else if(o.gap===2) {id='lead-2';text=`CỐ LÊN, ${l} NHÉ. SẼ CÓ MỘT NGÀY THÔI.`;}
    else if(o.gap===3) {id='lead-3';text=`VẪN CÒN CỐ À, ${l}?`;effect='burst';}
    else if(o.gap===4) {id='lead-4';text=`${l}, ĐẤU TIẾP HAY XIN ${w} CHỈ BÀI?`;effect='burst';}
    else if(o.gap<10) {id='lead-5-9';text=`${l}, BẠN ĐANG CHƠI HAY TẶNG TRẬN CHO ${w}?`;effect='surge';}
    else {id='lead-10';text=`${l}, ĐẾM TRẬN THUA MỆT CHƯA?`;effect='surge';}
  }
  let detail:string|undefined;
  if(o.cause==='finish') {
    if((o.brokenStreak??0)>=3) detail=`Chuỗi ${o.brokenStreak} trận của ${o.loser} vừa bị ${o.winner} cắt.`;
    else if(o.winless&&(o.total??0)>=3) detail=`${o.total} trận rồi. ${o.loser} vẫn chưa có trận nào.`;
    else if((o.streak??0)>=3) detail=`${o.winner} đã thắng ${o.streak} trận liên tiếp trước ${o.loser}.`;
  }
  return {id,text,detail,effect,winnerCta,loserCta};
}
