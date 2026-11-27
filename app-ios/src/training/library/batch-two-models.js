export const BATCH_TWO_IDS=['C3','C4','M8','M5-25','M5-5','P1-10','P1-50','P2-25','P2-75','P2-20'];
export const batchTwoKind=id=>['C3','C4'].includes(id)?'bridge':id==='M8'?'compensate':['M5-25','M5-5'].includes(id)?'scale':['P1-10','P1-50','P2-25','P2-75','P2-20'].includes(id)?'portion':null;

// Layout reads source operands and committed slots, never input or expected answers.
export function batchTwoState(id,q,nodes,slot,common){
 const numbers=q.prompt.match(/\d+/g).map(Number),slots=nodes.map(slot);
 if(common.kind==='bridge'){
  const subtract=id==='C4';
  return {...common,start:numbers[0],operand:numbers[1],sign:subtract?'−':'+',gap:slots[0],rest:slots[subtract?2:1],milestone:slots[subtract?1:2],direction:subtract?'back':'forward'};
 }
 if(common.kind==='compensate')return {...common,factor:numbers[0],operand:numbers[1],sign:nodes.at(-1).op==='sub'?'−':'+',gap:{...slots[0],value:Math.abs(100-numbers[1]),status:'given'},base:slots[1],adjustment:slots[2]};
 if(common.kind==='scale')return {...common,start:numbers[0],multiplier:numbers[1],scale:nodes.at(-1).args[1],divisions:nodes.slice(0,-1).map((node,i)=>({divisor:node.args[1],result:slots[i]}))};
 const [percent,whole]=numbers;
 const recipe={
  'P1-10':[{percent:10,parts:10,take:1,caption:'Chia thành 10 phần bằng nhau',slot:slots[0]}],
  'P1-50':[{percent:50,parts:2,take:1,caption:'Chia thành 2 phần bằng nhau',slot:slots[0]}],
  'P2-25':[{percent:50,parts:2,take:1,caption:'Chia đôi số gốc',slot:slots[0]},{percent:25,parts:4,take:1,caption:'Chia đôi một nửa',slot:slots[1]}],
  'P2-75':[{percent:50,parts:2,take:1,caption:'Chia đôi số gốc',slot:slots[0]},{percent:25,parts:4,take:1,caption:'Chia đôi một nửa',slot:slots[1]},{percent:75,parts:4,take:3,caption:'Lấy 3 phần tư',slot:slots[2]}],
  'P2-20':[{percent:20,parts:10,take:2,caption:'Chia tổng hai lần số gốc cho 10',slot:slots[1]}]
 }[id];
 return {...common,whole,percent,doubled:id==='P2-20'?slots[0]:null,rows:common.compact?[{...recipe.at(-1),slot:common.final}]:recipe};
}
