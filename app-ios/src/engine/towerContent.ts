// t4 content contract. Frozen for replay: issue a new ruleset for future balance changes.
import {SKILLS} from './skills';
import {createRng} from './rng';
import {questionKey} from './questionHistory';
export type Q={text:string;answer:number};
export type Band=0|1|2|3|4|5|6|7;
export type Family='C'|'M'|'D'|'R';
export type Task='add'|'sub'|'mul'|'div'|'inverse'|'ratio'|'group';
export const numbers=(q:Q)=>(q.text.match(/\d+/g)||[]).map(Number);
export function regroup(a:number,b:number,sub=false){let count=0,carry=0;while(a||b){carry=sub?Number(a%10-carry<b%10):Number(a%10+b%10+carry>=10);count+=carry;a=Math.floor(a/10);b=Math.floor(b/10);}return count;}
export function multiplicationCarries(a:number,b:number){let count=0,carry=0;while(a){const n=a%10*b+carry;carry=Math.floor(n/10);if(carry)count++;a=Math.floor(a/10);}return count;}
export function facts(q:Q){const ns=numbers(q);const binary=/^(\d+) ([+−×÷]) (\d+)$/.exec(q.text);if(binary){const a=+binary[1],b=+binary[3],op=binary[2];return `${a.toString().length} chữ số ${op} ${b.toString().length} chữ số${op==='+'||op==='−'?` · ${regroup(a,b,op==='−')} lần ${op==='+'?'nhớ':'mượn'}`:op==='×'?` · ${multiplicationCarries(a,b)} hàng phát sinh nhớ`:` · thương ${q.answer}`} · đáp án ${String(q.answer).length} chữ số`;}
 if(q.text.startsWith('? ×'))return `Tìm thừa số bằng quan hệ nhân–chia · thương ${q.answer}`;
 if(/ (tăng|giảm) /.test(q.text))return `Tăng/giảm ${ns[1]}% của ${ns[0]} · đáp án ${String(q.answer).length} chữ số`;
 if(q.text.includes('% của ?'))return `Tìm số gốc · tỷ lệ ${ns[0]}% · phần đã biết ${ns[1]}`;
 if(q.text.includes('%'))return `${ns[0]}% · số gốc ${ns[1]} · đáp án ${String(q.answer).length} chữ số`;
 if(q.text.startsWith('(')){const [a,b,c]=ns;const intermediate=q.text.includes('+')?a+b:a-b;return `Hai phép tính · kết quả trong ngoặc ${intermediate} · nhân ${c}`;}return 'Đặc điểm chưa phân loại';}
type Profile={id:string;task:Task;band:Band;ids:string[];label:string;contract:string;seconds:number;accept:(q:Q)=>boolean;transform?:(q:Q)=>Q;credit:string;};
const p=(task:Task,band:Band,ids:string,label:string,contract:string,seconds:number,accept:Profile['accept'],credit:string):Profile=>({id:`${task}-${band}`,task,band,ids:ids.split(' '),label,contract,seconds,accept,credit});
const between=(n:number,a:number,b:number)=>n>=a&&n<=b;
export const PROFILES:Record<Task,Profile[]>={add:[],sub:[],mul:[],div:[],inverse:[],ratio:[],group:[]};
for(const task of ['add','sub'] as const){const sub=task==='sub';
 PROFILES[task]=[
 p(task,0,sub?'C9':'C8',`Ba chữ số ${sub?'trừ':'cộng'} hai chữ số · một lần ${sub?'mượn':'nhớ'}`,'Số đầu 201–699, số sau 12–89, kết quả ≥100; đúng một lần nhớ/mượn theo cách tính theo hàng.',9,q=>{const [a,b]=numbers(q);return between(a,201,699)&&between(b,12,89)&&q.answer>=100&&regroup(a,b,sub)===1;},`C.${task}.one-regroup`),
 p(task,1,sub?'C9':'C8',`Ba chữ số ${sub?'trừ':'cộng'} hai chữ số · hai lần ${sub?'mượn':'nhớ'}`,'Giữ số đầu 201–699, số sau 12–89, kết quả ≥100; đúng hai lần nhớ/mượn. Tăng cấu trúc xử lý, giữ miền số.',10,q=>{const [a,b]=numbers(q);return between(a,201,699)&&between(b,12,89)&&q.answer>=100&&regroup(a,b,sub)===2;},`C.${task}.two-regroups`),
 p(task,2,sub?'C11':'C10',`Hai số ba chữ số · ít nhất hai lần ${sub?'mượn':'nhớ'}`,'Hai số 101–699; kết quả ≥100; ít nhất hai lần nhớ/mượn. Tăng số hàng của số thứ hai sau khi đã gặp hai lần nhớ/mượn.',11,q=>numbers(q).every(n=>between(n,101,699))&&q.answer>=100&&regroup(...numbers(q) as [number,number],sub)>=2,`C.${task}.three-by-three`)
 ];
}
PROFILES.mul=[
 p('mul',0,'M6','Hai chữ số ×3/4 có nhớ','12–89 ×3 hoặc 4; ít nhất một hàng phát sinh nhớ; không số tròn chục.',8.5,q=>{const [a,b]=numbers(q);return between(a,12,89)&&[3,4].includes(b)&&a%10!==0&&multiplicationCarries(a,b)>=1;},'M.two-digit.small-factor'),
 p('mul',1,'M6','Hai chữ số ×6–9 có nhớ','Giữ số đầu 12–89 và điều kiện có nhớ; mở thừa số sang 6–9.',10,q=>{const [a,b]=numbers(q);return between(a,12,89)&&between(b,6,9)&&a%10!==0&&multiplicationCarries(a,b)>=1;},'M.two-digit.large-factor'),
 p('mul',2,'M9','Ba chữ số ×3/4 có nhớ','101–399 ×3 hoặc 4; không số tròn chục; ít nhất một hàng nhớ. Mở số hàng, trở lại thừa số nhỏ để thử riêng tải giữ kết quả.',12,q=>{const [a,b]=numbers(q);return between(a,101,399)&&[3,4].includes(b)&&a%10!==0&&multiplicationCarries(a,b)>=1;},'M.three-digit.small-factor')
];
PROFILES.div=[
 p('div',0,'D4','Chia 6–9 · thương 13–29','Số chia 6–9; thương 13–29, không tròn chục. Giữ phép chia hết.',9,q=>between(numbers(q)[1],6,9)&&between(q.answer,13,29)&&q.answer%10!==0,'D.quotient13-29'),
 p('div',1,'D4a','Chia 6–9 · thương 31–49','Giữ số chia 6–9; mở thương 31–49, không tròn chục hoặc bội 5.',10,q=>between(numbers(q)[1],6,9)&&between(q.answer,31,49),'D.quotient31-49'),
 p('div',2,'D4a','Chia 6–9 · thương 51–79','Giữ số chia 6–9; mở thương 51–79, không tròn chục hoặc bội 5.',11,q=>between(numbers(q)[1],6,9)&&between(q.answer,51,79),'D.quotient51-79')
];
PROFILES.inverse=PROFILES.div.map((base,band)=>({...base,id:`inverse-${band}`,task:'inverse' as Task,label:base.label+' · tìm thừa số',seconds:base.seconds+1,credit:base.credit+'.inverse',contract:base.contract+' Biểu diễn dưới dạng ? × số chia = số bị chia.',transform:(q:Q)=>({text:`? × ${numbers(q)[1]} = ${numbers(q)[0]}`,answer:q.answer})}));
PROFILES.ratio=[
 p('ratio',0,'P2','Đổi tỷ lệ 20/25/75%','20/25/75% của số 120–400. Có cấu trúc để nhẩm, không đồng nhất số lớn với độ khó.',9,q=>between(numbers(q)[1],120,400),'R.percent.basic'),
 p('ratio',1,'P4','Đổi tỷ lệ 15%','15% của số 120–400. Thử phối hợp 10% và 5% nếu người chơi chọn cách đó; không kết luận họ dùng chiến thuật nào.',10,q=>q.text.startsWith('15%')&&between(numbers(q)[1],120,400),'R.percent15'),
 p('ratio',2,'P5','Đổi tỷ lệ 35/45/55/65/85/95%','Các tỷ lệ cần phối hợp khác nhau; số gốc 120–400. Độ khó tương đối với các họ khác cần người thật xác nhận.',12,q=>[35,45,55,65,85,95].includes(numbers(q)[0])&&between(numbers(q)[1],120,400),'R.percent.composed')
];
PROFILES.group=([ [11,19],[21,39],[41,59] ] as const).map(([lo,hi],band)=>p('group',band as Band,'X5',`Ngoặc rồi ×3/4 · trung gian ${lo}–${hi}`,`Trong ngoặc ra ${lo}–${hi}, sau đó nhân 3 hoặc 4. Ba toán hạng phục vụ giữ kết quả trung gian; không dùng làm trùm.`,10+band,q=>{const [a,b,c]=numbers(q);const mid=q.text.includes('+')?a+b:a-b;return between(mid,lo,hi)&&[3,4].includes(c);},`R.group.intermediate${lo}-${hi}`));
// Begin with familiar two-operand arithmetic, then preserve the reviewed 20–40 anchors.
const all=()=>true;
const binary=(q:Q)=>/^\d+ [+−×÷] \d+$/.test(q.text);
const early:Record<Task,Profile[]>={
 add:[p('add',0,'C1','Cộng bảng nhỏ','Hai số một chữ số.',6,all,'C.add.basic'),p('add',1,'C6','Cộng hai chữ số có nhớ','Giữ một phép cộng, có nhớ.',8,all,'C.add.two-digit')],
 sub:[p('sub',0,'C4','Trừ có mượn số nhỏ','Hai chữ số trừ một chữ số.',6.5,all,'C.sub.basic'),p('sub',1,'C7','Trừ hai chữ số có mượn','Một phép trừ hai chữ số, có mượn.',8,all,'C.sub.two-digit')],
 mul:[p('mul',0,'M1 M2','Bảng nhân','Phối trộn bảng nhân.',6,all,'M.tables'),p('mul',1,'M4a','Nhân nhỏ có nhớ','Hai chữ số nhỏ nhân3/4.',8,all,'M.small-carry')],
 div:[p('div',0,'D1 D2','Chia bảng','Chia hết trong bảng.',6.5,all,'D.tables'),p('div',1,'D4','Chia thương nhỏ','Chia3/4, thương13–29.',8,q=>[3,4].includes(numbers(q)[1])&&q.answer<=29,'D.small-quotient')],
 inverse:[],
 ratio:[p('ratio',0,'P1','10% /50%','Số gốc không quá200.',7,q=>numbers(q)[1]<=200,'R.percent.intro'),p('ratio',1,'P2','20% /25%','Số gốc không quá200, trước khi mở75%.',8,q=>numbers(q)[0]!==75&&numbers(q)[1]<=200,'R.percent.transition')],
 group:[p('group',0,'C2','Đổi nhịp cộng','Phép cộng hai toán hạng.',6.5,all,'C.add.transition'),p('group',1,'M4','Nhận cấu trúc ×11','Hai toán hạng, nhận cấu trúc quen thuộc.',8,all,'M.times11')]
};
early.inverse=early.div.map((v,b)=>({...v,id:`inverse-early${b}`,task:'inverse',seconds:v.seconds+1,transform:(q:Q)=>({text:`? × ${numbers(q)[1]} = ${numbers(q)[0]}`,answer:q.answer})}));
const advanced:Record<Task,Profile[]>={
 add:[p('add',5,'C12','Bốn chữ số cộng ba chữ số','Chỉ nhánh hai toán hạng.',13,q=>binary(q),'C.add.4by3'),p('add',6,'C13','Cộng hai số bốn chữ số','Có nhớ.',15,all,'C.add.4by4'),p('add',7,'C13','Cộng nhiều hàng nhớ','Ít nhất ba lần nhớ.',16,q=>regroup(...numbers(q) as [number,number])>=3,'C.add.expert')],
 sub:[p('sub',5,'C11','Trừ ba chữ số mở rộng','Ít nhất hai lần mượn; kết quả≥100.',12,q=>q.answer>=100&&regroup(...numbers(q) as [number,number],true)>=2,'C.sub.extended'),p('sub',6,'C14','Trừ bốn chữ số','Ít nhất hai lần mượn; kết quả≥1000.',15,q=>q.answer>=1000&&regroup(...numbers(q) as [number,number],true)>=2,'C.sub.4by4'),p('sub',7,'C14','Trừ nhiều hàng mượn','Ít nhất ba lần mượn; kết quả≥1000.',16,q=>q.answer>=1000&&regroup(...numbers(q) as [number,number],true)>=3,'C.sub.expert')],
 mul:[p('mul',5,'M9','Ba chữ số ×6–9','201–799 nhân6–9, có nhớ.',14,q=>between(numbers(q)[0],201,799)&&numbers(q)[1]>=6&&multiplicationCarries(...numbers(q) as [number,number])>=1,'M.3by1'),p('mul',6,'M10','Nhân hai chữ số tổng quát','Không thừa số tròn chục/25 hoặc bình phương; cấu trúc này được đo riêng.',16,q=>numbers(q).every(n=>n%10!==0&&n!==25)&&numbers(q)[0]!==numbers(q)[1],'M.2by2'),p('mul',7,'M12','Nhân ba chữ số với hai chữ số','Không thừa số tròn chục/25.',22,q=>numbers(q).every(n=>n%10!==0&&n!==25),'M.3by2')],
 div:[p('div',5,'D5','Chia ra ba chữ số','Chia6–9, thương101–149 không tròn chục.',13,q=>numbers(q)[1]>=6&&between(q.answer,101,149)&&q.answer%10!==0,'D.quotient101-149'),p('div',6,'D6','Chia cho hai chữ số','Số chia12–29 trừ25, thương21–49 không tròn.',16,q=>numbers(q)[1]>=12&&numbers(q)[1]!==25&&q.answer>=21&&q.answer%10!==0,'D.2digit-divisor'),p('div',7,'D7','Chia bốn chữ số','Số chia21–49, không tròn/25; thương41–75 không tròn.',19,q=>numbers(q)[1]>=21&&numbers(q)[1]%10!==0&&numbers(q)[1]!==25&&q.answer>=41&&q.answer%10!==0,'D.expert')],
 inverse:[],
 ratio:[p('ratio',5,'P6','Tăng / giảm tỷ lệ','15/30/40%, giữ tính nguyên.',14,q=>/(15|30|40)%$/.test(q.text),'R.percent.change'),p('ratio',6,'P7','Tìm số gốc','Tỷ lệ40/60/75%.',17,q=>/^(40|60|75)%/.test(q.text),'R.percent.reverse'),p('ratio',7,'P7','Tìm số gốc vùng cao','Tỷ lệ40/60/75%, số gốc≥400.',18,q=>q.answer>=400&&/^(40|60|75)%/.test(q.text),'R.percent.expert')],
 group:[p('group',5,'X5','Ngoặc nhân mở rộng','Trung gian41–79, nhân6–9.',14,q=>{const[a,b,c]=numbers(q);return c>=6&&between(q.text.includes('+')?a+b:a-b,41,79);},'R.group.extended'),p('group',6,'X8','Phối hợp căn / bình phương','Giữ kết quả trung gian của các phép đã học.',18,all,'R.powers.composed'),p('group',7,'T1','Phối hợp hai bước nâng cao','Phân loại nhánh biểu thức khi đo; không coi số toán hạng là độ khó.',23,all,'R.expert')]
};
advanced.inverse=advanced.div.map(v=>({...v,task:'inverse',seconds:v.seconds+1,transform:(q:Q)=>({text:`? × ${numbers(q)[1]} = ${numbers(q)[0]}`,answer:q.answer})}));
for(const task of Object.keys(PROFILES) as Task[]){PROFILES[task]=[...early[task],...PROFILES[task],...advanced[task]].map((v,b)=>({...v,band:b as Band,id:`${task}-${b}`}));}
export const TOWER_CONTENT_VERSION='tower-content-v1';
export const TOWER_MEASURE='tower-measure-v1';
export const TOWER_ANCHORS=[1,8,20,30,40,60,80,100] as const;
export const EVENTS=[[0],[2],[4],[6],[3],[1],[5],[7,8]];
export const ROLES=['entry','mix','mix','mix','mix','mix','transfer','prepare','boss'] as const;
export function contract(floor:number){
 if(!Number.isSafeInteger(floor)||floor<1)throw Error('Tầng không hợp lệ.');
 let segment=0;while(segment<6&&floor>TOWER_ANCHORS[segment+1])segment++;
 const top=floor>=100;
 const events=top?8:Math.floor(Math.min(1,(floor-TOWER_ANCHORS[segment])/(TOWER_ANCHORS[segment+1]-TOWER_ANCHORS[segment]))*8+1e-9);
 const changed=EVENTS.slice(0,events).flat();
 const band=(slot:number)=>(top?7:segment+Number(changed.includes(slot-1))) as Band;
 // The boss confirms the latest core skill introduced in this segment. A transfer
 // slot never introduces a surprise boss family; consolidation retains its target.
 const base:Task[]=['add','mul','div','sub','mul','div'];
 const latest=EVENTS.slice(0,Math.min(events,7)).flat().filter(i=>i<6).pop();
 const focus:Task=latest===undefined?(['add','mul','div'] as Task[])[(floor-1)%3]:base[latest];
 const transfer=(['inverse','ratio','group'] as const)[(floor-1)%3];
 const tasks:Task[]=[...base,transfer,focus,focus];
 const bossBand=Math.max(...base.map((task,i)=>task===focus?band(i+1):0)) as Band;
 const rows=tasks.map((task,i)=>{const b=i>=7?bossBand:band(i+1),profile=PROFILES[task][b];return {slot:i+1,family:(task==='add'||task==='sub'?'C':task==='mul'?'M':task==='div'?'D':'R') as Family,task,band:b,profile,role:ROLES[i],boss:i===8};});
 return {floor,segment,focus,transfer,rows};
}
export function towerPressure(floor:number){return .72+.28/(1+Math.max(0,floor-40)/80);}
export type DesignedQuestion=Q&{floor:number;slot:number;profileId:string;task:Task;family:Family;band:Band;seconds:number;source:string;key:string;features:string;reason:string;credit:string;multi:boolean;};
export function reason(profile:Profile,slot:number,floor:number){
 const role=slot===9?'Trùm xác nhận lại biến thể khác của yêu cầu đã có trong tầng; câu 8 cùng chuẩn và giờ.':slot===8?'Chuẩn bị trực tiếp cho trùm; chưa giới thiệu một yêu cầu mới ở câu 9.':slot===7?'Kiểm tra vận dụng bằng biểu diễn khác; vị trí này luân phiên tìm thừa số, tỷ lệ và ngoặc qua ba tầng.':slot>=4?'Gặp lại họ phép tính sau khi đã chuyển sang dạng khác, giúp quan sát độ ổn định trong đề trộn.':'Vào nhịp bằng chuẩn của chính tầng; không chèn câu cơ bản ngoài vùng.';
 return role+' '+profile.contract+' Bằng chứng ghi nhận: '+profile.label+'; cần nhiều lần và nhiều ván trước khi kết luận thành thạo.';
}
export interface TowerContentState {seed:number;issued:number;recent:string[];}
export const newTowerContent=(seed:number):TowerContentState=>({seed,issued:0,recent:[]});
export function makeSampler(seed:number,state:TowerContentState=newTowerContent(seed)){
 const recent=state.recent;
 return (floor:number,slot:number):DesignedQuestion=>{
  const rng=createRng((Math.imul(seed^++state.issued,0x45d9f3b)^Math.imul(floor,7919)^slot)>>>0);
  const r=contract(floor).rows[slot-1],p=r.profile;
  const id=p.ids[Math.floor(rng()*p.ids.length)],s=SKILLS.find(x=>x.id===id)!;
  for(let n=0;n<10000;n++){
   const raw=s.gen(rng);if(!Number.isSafeInteger(raw.answer)||!p.accept(raw))continue;
   const q=p.transform?p.transform(raw):raw,key=questionKey(raw.text);if(recent.includes(key))continue;
   recent.push(key);if(recent.length>18)recent.shift();
   return {...q,floor,slot,profileId:p.id,task:r.task,family:r.family,band:r.band,seconds:Math.round(Math.max(3,(p.seconds+Math.max(0,String(q.answer).length-3)*.3)*towerPressure(floor))*1000)/1000,source:s.id+(p.transform?'→inverse':''),key,features:facts(q),reason:reason(p,slot,floor),credit:p.credit,multi:(q.text.match(/[+−×÷]/g)||[]).length>1};
  }
  throw Error('Không tìm được câu đúng hợp đồng '+p.id+'; không hạ chuẩn để lấp chỗ.');
 };
}
