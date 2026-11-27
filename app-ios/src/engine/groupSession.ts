import { compareRacers, raceRemaining, type Racer } from './group';
export const GROUP_SESSION_VERSION='group-session-v1';
export const GROUP_POINTS=[10,7,5,4,3,2,1,0] as const;
export type GroupEndReason='finish'|'last_alive'|'time'|'all_dead'|'cancelled';
export interface GroupStanding {id:string;name:string;points:number;played:number;places:number[];rank:number;previousRank:number;lastPlace:number|null;lastAward:number;lastRound:string|null;bottomStreak:number;}
export interface GroupHeadline {id:string;text:string;detail:string;effect:'stamp'|'burst'|'surge';}
export interface GroupRoundPlayer {id:string;name:string;place:number;award:number;left:boolean;correct:number;score:number;hearts:number;debt:number;bestCombo:number;sent:number;received:number;}
export interface GroupRound {id:string;number:number;startAt:number;endedAt:number;reason:GroupEndReason;winner:string|null;bottom:string|null;players:GroupRoundPlayer[];headline:GroupHeadline;leaderChanged:boolean;}
export interface GroupSession {closed?:GroupSessionFinal;id:string;createdAt:number;rounds:number;standings:GroupStanding[];last:GroupRound|null;streakOwner:string|null;streak:number;recentCopies:string[];}
export const newGroupSession=(id:string,now=Date.now()):GroupSession=>({id,createdAt:now,rounds:0,standings:[],last:null,streakOwner:null,streak:0,recentCopies:[]});
export function compareStanding(a:GroupStanding,b:GroupStanding){return b.points-a.points||a.places.reduce((v,n,i)=>v||(b.places[i]??0)-n,0);}
export function rankStandings(rows:GroupStanding[]){
 const sorted=rows.slice().sort((a,b)=>compareStanding(a,b)||a.id.localeCompare(b.id));
 sorted.forEach((r,i)=>{r.rank=i&&compareStanding(r,sorted[i-1])===0?sorted[i-1].rank:i+1;});return sorted;
}
const replace=(s:string,w:string,l:string)=>s.replaceAll('{w}',w.toUpperCase()).replaceAll('{l}',l.toUpperCase());
// 32 câu đã chốt; nhóm tình huống quyết định trước, biến thể chỉ chọn trong nhóm đó.
export const GROUP_COPY:Record<string,string[]>={
 broken:['{l}, HẾT GIỜ ĐỨNG LỚP.','{w} VỪA TẮT MIC THẦY {l}.','THẦY {l} XUỐNG DƯỚI NGỒI NHÉ.','{w} VỪA GIẢI TÁN LỚP PHỤ ĐẠO.'],
 takeover:['{l}, ĐANG GÁY THÌ MẤT NGÔI.','{w} LÊN ĐẦU. {l} XUỐNG GIỌNG.'],
 tied:['{l}, DỊCH RA. {w} NGỒI CÙNG.','HAI NGƯỜI MỘT NGÔI. VÁN SAU BỚT MỘT.'],
 dominant:['{w} ĐANG MỞ LỚP PHỤ ĐẠO À?','CẢ PHÒNG ĐI THI. {w} ĐI CHẤM BÀI.','AI MỜI THẦY GIÁO VÀO PHÒNG ĐẤY?','CẢ PHÒNG ĐỊNH ĐỂ {w} GÁY ĐẾN BAO GIỜ?'],
 redemption:['ĐỨA CẢ PHÒNG CƯỜI VỪA ĐỨNG ĐẦU.','VỪA GỌI {w} NGU XONG. GIỜ AI NGU?','{w} ĐỔI CHỖ. CẢ PHÒNG ĐỔI THÁI ĐỘ.','{w} KHÔNG GỠ NHỤC. {w} CHUYỂN NHỤC.'],
 bottom:['{l}, GHẾ CUỐI LÀ MUA ĐỨT À?','CẢ PHÒNG ĐỔI CHỖ. {l} GIỮ NGUYÊN.','{l} GIỮ ĐÁY CHẮC HƠN NGƯỜI TA GIỮ NGÔI.','{l}, CHƠI TIẾP HAY XIN CHỮA BÀI?'],
 current:['{w} NHẤT. AI KHÔNG PHỤC THÌ BẤM TIẾP.','{w} GÁY ĐƯỢC RỒI. CẢ PHÒNG CHỊU KHÓ NGHE.','{w} LẤY ĐIỂM. CẢ PHÒNG LẤY KINH NGHIỆM.','BẢNG ĐIỂM NÓI {w} NHẤT. CÃI TIẾP KHÔNG?'],
 close:['{l}, CÒN MỘT CÂU THÔI MÀ.','{l}, SUÝT THÌ CŨNG LÀ THUA.'],
 survivor:['{w} CÒN TIM. CẢ PHÒNG CÒN TỨC.','CẢ PHÒNG HẾT TIM. {w} HẾT ĐỐI THỦ.'],
 all_dead:['KHÔNG AI NGU NHẤT. CẢ PHÒNG NGU ĐỀU.','PHÉP TÍNH THẮNG. CẢ PHÒNG THUA.','CẢ PHÒNG HẾT TIM. CHƯA AI HẾT CAY.','BẤM VÁN NỮA ĐI. ĐỪNG ĐỂ KẾT THÚC NHƯ NÀY.']};
const leaders=(rows:GroupStanding[])=>rows.filter(x=>x.rank===1&&x.played>0);
const sole=(rows:GroupStanding[])=>leaders(rows).length===1?leaders(rows)[0]:undefined;
/** Bỏ ID khỏi so sánh thành tích thật: không đóng dấu bét vì thứ tự mã ngẫu nhiên. */
function performanceEqual(a:Racer,b:Racer){
 if(a.finishedAt!==null||b.finishedAt!==null)return a.finishedAt!==null&&a.finishedAt===b.finishedAt;
 return (a.hearts>0)===(b.hearts>0)&&(a.hearts>0?raceRemaining(a)===raceRemaining(b)&&a.score===b.score:a.eliminatedAt===b.eliminatedAt&&a.score===b.score);
}
export function completeGroupRound(previous:GroupSession,racers:Racer[],leftIds:string[],reason:GroupEndReason,startAt:number,now=Date.now()):GroupSession{
 if(previous.closed)return previous;
 const roundId=previous.id+':'+startAt;
 if(previous.last&&previous.last.startAt>=startAt)return previous;
 const s:GroupSession=JSON.parse(JSON.stringify(previous));
 const left=new Set(leftIds),order=racers.slice().sort(compareRacers);
 const valid=order.filter(r=>!left.has(r.id));
 const bottom=reason!=='cancelled'&&valid.length>=2&&!performanceEqual(valid.at(-1)!,valid.at(-2)!)?valid.at(-1)!.id:null;
 const winner=reason!=='cancelled'&&reason!=='all_dead'&&valid.length>0&&(valid.length===1||!performanceEqual(valid[0],valid[1]))?valid[0].id:null;
 const before=sole(previous.standings);
 s.standings.forEach(r=>{r.previousRank=r.rank;});
 const players:GroupRoundPlayer[]=order.map((p,i)=>{
  let place=i+1;while(place>1&&performanceEqual(p,order[place-2]))place--;
  const award=reason==='cancelled'||left.has(p.id)?0:GROUP_POINTS[Math.min(place-1,7)];
  return {id:p.id,name:p.name,place,award,left:left.has(p.id),correct:p.correct,score:p.score,hearts:p.hearts,debt:p.debt,bestCombo:p.bestCombo,sent:p.sent,received:p.received};
 });
 if(reason!=='cancelled'){
  s.rounds++;
  for(const p of players){
   let row=s.standings.find(r=>r.id===p.id);
   if(!row){row={id:p.id,name:p.name,points:0,played:0,places:Array(8).fill(0),rank:0,previousRank:0,lastPlace:null,lastAward:0,lastRound:null,bottomStreak:0};s.standings.push(row);}
   row.previousRank=row.rank;row.name=p.name;row.played++;row.points+=p.award;
   if(!p.left)row.places[p.place-1]++;
   row.lastPlace=p.left?null:p.place;row.lastAward=p.award;row.lastRound=roundId;
   row.bottomStreak=p.id===bottom?row.bottomStreak+1:0;
  }
  s.standings=rankStandings(s.standings);
  s.streak=winner?(s.streakOwner===winner?s.streak+1:1):0;s.streakOwner=winner;
 }
 const after=sole(s.standings),win=players.find(p=>p.id===winner),runner=players.find(p=>p.id!==winner&&!p.left),loser=players.find(p=>p.id===bottom);
 const participated=(id:string)=>players.some(p=>p.id===id&&!p.left);
 let category='current',w=win?.name??'',l=runner?.name??'',detail='',effect:GroupHeadline['effect']='stamp';
 if(reason==='cancelled'){category='cancelled';detail='Trận không tính điểm. Tổng buổi được giữ nguyên.';}
 else if(reason==='all_dead'){category='all_dead';detail='Không ai về đích. Điểm thứ hạng vẫn được cộng.';}
 else if(win&&previous.streak>=3&&previous.streakOwner!==winner&&previous.streakOwner&&participated(previous.streakOwner)){
  category='broken';l=players.find(p=>p.id===previous.streakOwner)!.name;detail=`${win.name} cắt chuỗi ${previous.streak} ván thắng của ${l}.`;effect='surge';
 }else if(after&&before&&before.id!==after.id&&participated(before.id)&&participated(after.id)){
  category='takeover';w=after.name;l=before.name;detail=`${w} giành ngôi đầu buổi với ${after.points} điểm.`;effect='surge';
 }else if(before&&leaders(s.standings).length>1&&leaders(s.standings).some(r=>r.id===before.id)){
  const challenger=leaders(s.standings).find(r=>r.id!==before.id&&participated(r.id));
  if(challenger){category='tied';w=challenger.name;l=before.name;detail=`${w} và ${l} đang đồng dẫn đầu.`;effect='burst';}
 }
 if(category==='current'&&win&&s.streak>=3){category='dominant';detail=`${win.name} thắng ${s.streak} ván liên tiếp.`;}
 if(category==='current'&&win&&previous.last?.bottom===winner){category='redemption';detail=`${win.name} từ bét ván trước lên nhất ván này.`;effect='surge';}
 if(category==='current'&&loser&&(s.standings.find(r=>r.id===bottom)?.bottomStreak??0)>=3){category='bottom';l=loser.name;detail=`${l} bét ${s.standings.find(r=>r.id===bottom)!.bottomStreak} ván liên tiếp đã tham gia.`;}
 if(category==='current'&&win&&reason==='finish'&&runner?.correct===29&&runner.debt===0&&runner.hearts>0){category='close';l=runner.name;detail=`${l} còn đúng một câu và không còn câu phạt.`;}
 if(category==='current'&&win&&reason==='last_alive'){category='survivor';detail=`${win.name} là người cuối cùng còn tim.`;}
 if(!detail&&win)detail=reason==='time'?'Hết 3 phút: xếp theo luật đua, không theo điểm buổi.':`${win.name} về đích và giải hết câu phạt.`;
 let copyId=category,text='KÈO NÀY CHƯA XỬ XONG.';
 if(category!=='cancelled'&&!win&&reason!=='all_dead'){text='KÈO NÀY CHƯA PHÂN CAO THẤP.';detail='Thành tích bằng nhau; giữ thứ hạng bằng nhau.';}
 else if(GROUP_COPY[category]){const candidates=GROUP_COPY[category].map((t,i)=>({id:category+':'+i,text:t}));const choice=candidates.find(c=>!s.recentCopies.slice(-6).includes(c.id))??candidates[s.rounds%candidates.length];copyId=choice.id;text=replace(choice.text,w,l);}
 if(category!=='cancelled'){s.recentCopies=[...s.recentCopies,copyId].slice(-12);}
 s.last={id:roundId,number:s.rounds,startAt,endedAt:now,reason,winner,bottom,players,headline:{id:copyId,text,detail,effect},leaderChanged:!!after&&after.id!==before?.id};
 return s;
}
export function groupPersonal(session:GroupSession,id:string){
 const me=session.standings.find(r=>r.id===id),top=sole(session.standings),mine=session.last?.players.find(p=>p.id===id);
 if(!me)return {text:'Ván đầu của bạn. Vào xem ai phải đổi chỗ!',cta:'Vào đấu'};
 if(mine?.left)return {text:'Điểm các ván trước vẫn được giữ. Ván tới chơi cho trọn nhé.',cta:'Đấu tiếp'};
 if(top?.id===id){const next=session.standings.find(r=>r.id!==id);return {text:next?`${next.name} kém bạn ${me.points-next.points} điểm. Ván sau đổi chủ?`:'Bạn đang giữ ngôi đầu buổi.',cta:'Giữ ngôi'};}
 if(me.rank===1)return {text:'Đang đồng dẫn đầu. Ván sau phân ngôi!',cta:'Phân cao thấp'};
 if(session.last?.bottom===id)return {text:'Bét ván vừa rồi. Nuốt nổi không?',cta:'Gỡ nhục'};
 const above=session.standings.filter(r=>r.rank<me.rank).at(-1);
 return {text:above?`${above.name} đang hơn bạn ${above.points-me.points} điểm. Vượt được không?`:'Ván tới phải có chuyện để gáy.',cta:me.rank===2?'Cướp ngôi':'Đấu tiếp'};
}
export const groupPlace=(place:number)=>['Nhất','Nhì','Ba','Tư','Năm','Sáu','Bảy','Tám'][place-1]??String(place);

export const GROUP_THRONE_VERSION='group-throne-v1';
export interface GroupSessionFinal {id:string;version:typeof GROUP_THRONE_VERSION;closedAt:number;rounds:number;standings:GroupStanding[];leaders:string[];}
/** Bản tổng kết bất biến: không tự phân thắng bằng ID khi thành tích còn bằng nhau. */
export function closeGroupSession(session:GroupSession,now=Date.now()):GroupSession{
 if(session.closed)return session;
 const standings=rankStandings(session.standings.filter(p=>p.played>0).map(p=>({...p,places:[...p.places]})));
 if(!session.rounds||!standings.length)throw Error('Buổi này chưa có ván tính điểm để vinh danh.');
 return {...session,closed:{id:session.id+':final',version:GROUP_THRONE_VERSION,closedAt:now,rounds:session.rounds,standings,leaders:standings.filter(p=>p.rank===1).map(p=>p.id)}};
}
