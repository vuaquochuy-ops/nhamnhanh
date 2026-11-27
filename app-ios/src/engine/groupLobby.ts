import type {GroupMember,GroupSnapshot} from '../net/groupProtocol';
import {t as defaultT} from '../i18n/core';
const vietnamese:typeof defaultT=(source,values)=>defaultT(source,values,'vi');
export const roomCodeLabel=(code:string)=>`${code.slice(0,3)} ${code.slice(3)}`;
export function joinedNames(names:string[],t:typeof defaultT=vietnamese){
 if(names.length<2)return names[0]??'';
 if(names.length>3)return t('{a}, {b} và {n} người nữa',{a:names[0],b:names[1],n:names.length-2});
 return t('{names} và {last}',{names:names.slice(0,-1).join(', '),last:names.at(-1)!});
}
export function groupLobbyView(room:GroupSnapshot,myId:string,lastJoinedId?:string|null,t:typeof defaultT=vietnamese){
 const members=room.members,me=members.find(m=>m.id===myId),participants=members.filter(m=>m.participating!==false);
 const readyN=participants.filter(m=>m.ready&&m.connected!==false).length,enough=participants.length>=2,alone=members.length===1;
 const stage=alone?'alone':me?.participating===false?'watching':me?.ready?'waiting':'notready';
 const pending=participants.filter(m=>m.id!==myId&&!(m.ready&&m.connected!==false));
 const joined=members.find(m=>m.id===lastJoinedId&&m.id!==myId);
 let title='',accent='';
 if(stage==='alone'){title=t('Phòng của bạn');accent=t('ai ngu nhất?');}
 else if(stage==='watching'){title=t('Bạn ngồi hóng');accent=t('xem ai gục');}
 else if(stage==='notready'){
  if(joined){title=t('{name} đã vào phòng',{name:joined.name});accent=t('đông vui rồi');}
  else if(enough&&!pending.length){title=t('Cả hội chờ mỗi bạn');accent=t('nhanh lên!');}
  else{title=t('{n} người trong phòng',{n:members.length});accent=t('chiến thôi');}
 }else if(!enough){title=t('Chờ thêm người đấu');accent=t('buồn ghê');}
 else{
  const online=pending.filter(m=>m.connected!==false);
  title=online.length?t('Chờ {names}',{names:joinedNames(online.map(m=>m.name),t)}):t('Chờ {name} nối lại',{name:joinedNames(pending.map(m=>m.name),t)});
  accent=t(online.length?'run à?':'mạng lag');
 }
 const seatsLeft=Math.max(0,8-members.length);
 const footerLine=alone?t('Cần thêm 1 người để bắt đầu · gửi link ở trên'):t(seatsLeft?'{r}/{p} sẵn sàng · đủ hội là tự đếm ngược':'{r}/{p} sẵn sàng · phòng đã đủ 8 người',{r:readyN,p:participants.length})+(!enough?' · '+t('cần ít nhất 2 người đấu'):'');
 return {stage,title,accent,footerLine,seatsLeft,enough,readyN,participants:participants.length,joined:stage==='notready'&&!!joined,cells:[...members.filter(m=>m.id===myId),...members.filter(m=>m.id!==myId)]};
}
export type JoinNotice={room:string;members:GroupMember[];id:string|null;until:number};
/** Snapshot đầu và thay đổi ready/participate không tạo thông báo vừa vào. */
export function nextJoinNotice(previous:JoinNotice|null,room:GroupSnapshot,now:number,myId:string):JoinNotice{
 const same=previous?.room===room.code;
 const changed=same&&room.members.some(m=>{const old=previous.members.find(x=>x.id===m.id);return old&&(old.ready!==m.ready||old.participating!==m.participating);});
 const fresh=same&&!changed?room.members.find(m=>m.id!==myId&&!previous.members.some(x=>x.id===m.id)):undefined;
 return {room:room.code,members:room.members.map(m=>({...m})),id:changed?null:fresh?.id??(same&&previous.until>now?previous.id:null),until:fresh?now+4000:previous?.until??0};
}
export function closedInviteError(message?:string|null,code?:string){return code==='not_found'||code==='full'||message==='Phòng đã hết hạn hoặc không tồn tại. Hãy xin lời mời mới.'||message==='Phòng đã đủ 8 người. Hãy đợi có chỗ trống.';}
