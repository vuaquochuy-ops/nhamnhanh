const stages=['result-seed','compose','message','accept','game','result','later','reply'];
const people=['Huy','Bình','Chi'];
const questions=[{text:'7 × 8',answer:56},{text:'36 + 27',answer:63},{text:'12 × 11',answer:132}];
function initial(){return {storyVersion:2,stage:'result-seed',sender:0,receiver:1,scores:[43000,null,null],attempts:[0,0,0],history:[],input:'',index:0,wrong:0,elapsed:0,note:'',feedback:'',pack:'demo-seed-43'};}
function fmt(ms){return (ms/1000).toFixed(2).replace('.',',');}
function transition(old,action,p={}){
 const s=JSON.parse(JSON.stringify(old));s.note='';
 if(action==='challenge'&&s.stage==='result-seed'){s.sender=0;s.receiver=1;s.stage='compose';return s;}
 if(action==='send'&&s.stage==='compose'){s.stage='message';return s;}
 if(action==='open'&&s.stage==='message'){s.stage='accept';return s;}
 if(action==='later'&&s.stage==='accept'){s.stage='later';return s;}
 if(action==='resume'&&s.stage==='later'){s.stage='accept';return s;}
 if((action==='accept'&&s.stage==='accept')||(action==='retry'&&s.stage==='result')){
  s.stage='game';s.index=0;s.wrong=0;s.input='';s.feedback='';s.attempts[s.receiver]++;
  s.elapsed=s.receiver===1?36600:s.attempts[s.receiver]>1?35400:37000;return s;
 }
 if(action==='key'&&s.stage==='game'){
  s.feedback='';if(p.key==='clear')s.input='';else if(p.key==='del')s.input=s.input.slice(0,-1);else if(/^\d$/.test(p.key))s.input=(s.input+p.key).slice(0,5);else return s;
  const q=questions[s.index];if(s.input.length<String(q.answer).length)return s;
  if(s.input!==String(q.answer)){s.wrong++;s.elapsed+=2000;s.input='';s.feedback='Chưa đúng · +2 giây. Thử lại nhé.';return s;}
  const increments=s.receiver===1?[800,700,900]:s.attempts[s.receiver]>1?[900,1000,1100]:[900,1000,1300];
  s.elapsed+=increments[s.index];s.index++;s.input='';
  if(s.index===3){
   s.scores[s.receiver]=s.elapsed;s.stage='result';
   if(!s.history.some(h=>h.from===s.sender&&h.to===s.receiver))s.history.push({from:s.sender,to:s.receiver,pack:s.pack,score:s.elapsed});
  }return s;
 }
 if(action==='challenge-next'&&s.stage==='result'&&s.receiver===1){s.sender=1;s.receiver=2;s.stage='compose';return s;}
 if(action==='reply'&&s.stage==='result'){s.stage='reply';return s;}
 if(action==='back-result'&&s.stage==='reply'){s.stage='result';return s;}
 if(action==='send-reply'&&s.stage==='reply'){s.stage='result';s.note='Tin nhắn trả lời đã được mô phỏng.';return s;}
 return s;
}
function verdict(s){const delta=s.scores[s.sender]-s.scores[s.receiver];return {delta,won:delta>0,tied:delta===0,amount:fmt(Math.abs(delta))};}
function story(s){
 if(s.stage==='result-seed')return 'Huy vừa chơi xong và muốn thách một người bạn.';
 if(s.stage==='compose')return `${people[s.sender]} gửi thành tích cho ${people[s.receiver]}.`;
 if(s.stage==='message')return `${people[s.receiver]} nhận được tin nhắn này.`;
 if(s.stage==='accept'||s.stage==='later')return `${people[s.receiver]} mở lời thách đấu từ ${people[s.sender]}.`;
 if(s.stage==='game')return `${people[s.receiver]} đang đua với ván ${people[s.sender]} đã chơi trước.`;
 if(s.stage==='reply')return `${people[s.receiver]} gửi kết quả về cho ${people[s.sender]}.`;
 return s.receiver===1?'Bình vừa chơi xong. Giờ Bình có thành tích để thách Chi.':s.scores[2]<s.scores[1]?'Chi đã vượt Bình. Đến lượt Bình nhận kết quả.':'Chi vừa chơi xong. Lời thách đấu của Bình còn đó để gỡ lại.';
}
module.exports={initial,transition,verdict,story,people,questions,fmt,stages};
