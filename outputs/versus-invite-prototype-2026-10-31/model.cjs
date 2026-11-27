const titles={A:'Huy',B:'Bình',C:'Chi'};
const questions=[{text:'7 × 8',answer:56},{text:'36 + 27',answer:63},{text:'12 × 11',answer:132}];
function initial(scenario='online'){
 return {version:1,active:'A',scenario,clock:0,seq:0,actors:Object.fromEntries(Object.keys(titles).map(id=>[id,{id,name:id==='A'?'Huy':'',screen:id==='A'?'entry':'inbox',online:!(id==='A'&&scenario==='absent'),invite:null,ready:false}])),invites:[],messages:[],matches:[],edges:[],events:[],notice:''};
}
function display(s,id){return s.actors[id].name.trim()||titles[id];}
function log(s,type,actor,detail=''){s.events.push({n:++s.seq,type,actor,detail});s.events=s.events.slice(-36);}
function inviteFor(s,id){return s.invites.find(i=>i.id===s.actors[id].invite);}
function matchFor(s,id){return [...s.matches].reverse().find(m=>m.players.includes(id)&&m.invite===s.actors[id].invite);}
function apply(current,action,p={}){
 const s=JSON.parse(JSON.stringify(current));s.notice='';const id=p.actor||s.active,a=s.actors[id];
 if(action==='switch'){s.active=p.actor;return s;}
 if(action==='name'){a.name=p.value.slice(0,16);return s;}
 if(action==='create'){
  if(!a.name.trim()){s.notice='Điền tên của bạn trước nhé.';return s;}
  if(id==='C'){s.notice='Đã đi hết chuỗi A → B → C trong bản mẫu.';return s;}
  const previous=inviteFor(s,id);
  if(previous&&previous.guest){const peer=previous.host===id?previous.guest:previous.host;s.actors[peer].screen='left';s.actors[peer].ready=false;}
  const i={id:'invite-'+(s.invites.length+1),host:id,target:id==='A'?'B':'C',guest:null,created:s.clock,expires:s.clock+86400000,code:id==='A'?'284619':'735028',sent:false,opened:false};
  s.invites.push(i);a.invite=i.id;a.screen='host';a.ready=false;log(s,'Lời mời đã tạo',id,i.id);return s;
 }
 if(action==='send'){
  const i=inviteFor(s,id);if(!i)return s;
  i.sent=true;if(!s.messages.some(m=>m.invite===i.id))s.messages.push({invite:i.id,from:id,to:i.target});
  log(s,'Chia sẻ mô phỏng',id,i.id);s.notice='Lời mời đã sẵn sàng. Quay lại đây để đón bạn.';return s;
 }
 if(action==='open'){
  const i=s.invites.find(i=>i.id===p.invite);if(!i)return s;
  const recipient=p.actor||i.target;s.active=recipient;s.actors[recipient].invite=i.id;s.actors[recipient].screen='landing';i.opened=true;
  if(s.scenario==='expired'&&i.host==='A')s.clock=i.expires+1;
  if(s.scenario==='claimed'&&i.host==='A')i.guest='other';
  log(s,'Link đã mở',recipient,i.id+' · chưa tính người chơi mới');return s;
 }
 if(action==='join'){
  const i=inviteFor(s,id);if(!i||!a.name.trim())return s;
  if(i.cancelled){s.notice='Lời mời đã được hủy.';return s;}
  if(s.clock>=i.expires){s.notice='Lời mời đã hết hạn.';return s;}
  if(i.guest&&i.guest!==id){s.notice='Lời mời này đã có người nhận.';return s;}
  i.guest=id;a.screen='room';a.ready=false;
  s.actors[i.host].screen='room';s.actors[i.host].ready=false;
  log(s,'Đã vào phòng',id,i.id+' · chưa có thao tác chơi');return s;
 }
 if(action==='return'){
  const i=inviteFor(s,id);if(!i)return s;
  s.actors[i.host].online=true;log(s,'Người mời quay lại',i.host,i.id);return s;
 }
 if(action==='ready'){
  const i=inviteFor(s,id);if(!i?.guest||!s.actors[i.host].online||!s.actors[i.guest]?.online)return s;
  a.ready=!a.ready;log(s,a.ready?'Sẵn sàng':'Hủy sẵn sàng',id,i.id);
  if(s.actors[i.host].ready&&s.actors[i.guest].ready){
   const m={id:'match-'+(s.matches.length+1),invite:i.id,players:[i.host,i.guest],index:0,input:'',wrong:0,answers:{[i.host]:0,[i.guest]:0},phase:'countdown',count:3,finished:false};
   s.matches.push(m);for(const k of m.players){s.actors[k].screen='countdown';s.actors[k].ready=false;}s.active=i.guest;log(s,'Bắt đầu đếm ngược',i.guest,m.id);
  }return s;
 }
 if(action==='tick'){
  const m=s.matches.find(m=>m.id===p.match);if(!m||m.phase!=='countdown')return s;
  m.count--;if(m.count<=0){m.phase='game';for(const k of m.players)s.actors[k].screen='game';log(s,'Trận mẫu bắt đầu',m.players[1],m.id);}return s;
 }
 if(action==='key'){
  const m=matchFor(s,id);if(!m||m.phase!=='game')return s;
  if(p.key==='clear')m.input='';else if(p.key==='del')m.input=m.input.slice(0,-1);else if(/^\d$/.test(p.key))m.input=(m.input+p.key).slice(0,5);
  const q=questions[m.index];if(m.input.length<String(q.answer).length)return s;
  if(m.input!==String(q.answer)){m.wrong++;m.input='';s.notice='Chưa đúng, thử lại nhé.';return s;}
  m.input='';m.answers[id]++;
  // The other device is a local fixture opponent, never a production socket.
  const peer=m.players.find(k=>k!==id);m.answers[peer]=Math.max(1,m.answers[peer]);
  const i=inviteFor(s,id);
  if(!s.edges.some(e=>e.child===i.guest)&&m.answers[i.host]>0&&m.answers[i.guest]>0){
   const parentEdge=s.edges.find(e=>e.child===i.host);s.edges.push({parent:i.host,child:i.guest,invite:i.id,match:m.id,generation:parentEdge?parentEdge.generation+1:1});log(s,'Người mới đã thực chơi',i.guest,i.host+' → '+i.guest+' · cả hai đã trả lời');
  }
  m.index++;if(m.index===questions.length){m.finished=true;m.phase='result';m.winner=i.guest;for(const k of m.players)s.actors[k].screen='result';log(s,'Trận mẫu hoàn thành',id,m.id);}return s;
 }
 if(action==='leave'){
  const i=inviteFor(s,id);a.screen='entry';a.ready=false;
  if(i?.guest){const peer=i.host===id?i.guest:i.host;if(s.actors[peer])s.actors[peer].screen='left';}return s;
 }
 if(action==='cancel'){const i=inviteFor(s,id);if(i)i.cancelled=true;a.screen='entry';a.ready=false;log(s,'Lời mời đã hủy',id,i?.id||'');return s;}
 if(action==='solo'){a.screen='solo';return s;}
 if(action==='back'){const i=inviteFor(s,id);a.screen=i?.guest===id?'room':i?'landing':'entry';return s;}
 if(action==='copy'){log(s,'Sao chép mô phỏng',id,p.kind||'invite');s.notice=p.kind==='remind'?'Lời nhắn mẫu đã sẵn sàng để gửi cho bạn.':'Link đã được sao chép trong bản mẫu.';return s;}
 return s;
}
module.exports={initial,apply,display,inviteFor,matchFor,questions,titles};
