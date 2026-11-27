import bank from './bank.json';

// These are review pilots. Their exercise schedule never writes production mastery.
export const PILOTS = {
  M4: {title:'Nhân 11', group:'Làm theo quy trình', short:'Nhân 10, rồi cộng thêm một lần.',
    logic:'11 lần một số là 10 lần số đó, cộng thêm chính số đó. Bạn giữ cùng một số trong cả hai phần.',
    levels:['Tính từng phần','Tự nối hai phần','Nhẩm phần nhân 10','Tự làm cả câu']},
  'X2-add': {title:'Nhân trước, cộng sau', group:'Phối hợp nhiều kỹ năng', short:'Tính cụm nhân, thay vào chỗ cũ, rồi cộng.',
    logic:'Khi không có ngoặc, tính nhân trước cộng. Thay cả cụm nhân bằng kết quả của nó; các số và dấu còn lại giữ nguyên.',
    levels:['Cụm nhân được chỉ sẵn','Tự chọn cụm tính trước','Nhẩm cụm nhân','Tự làm cả câu']},
  'X2-sub': {title:'Nhân trước, trừ sau', group:'Phối hợp nhiều kỹ năng', short:'Tính cụm nhân, thay vào chỗ cũ, rồi trừ.',
    logic:'Khi không có ngoặc, tính nhân trước trừ. Thay cả cụm nhân bằng kết quả của nó; giữ nguyên dấu trừ phía trước.',
    levels:['Cụm nhân được chỉ sẵn','Tự chọn cụm tính trước','Nhẩm cụm nhân','Tự làm cả câu']},
};
export const storageKey=id=>'nham-shared-pilot-v1:'+id;
export function initial(id='M4') { return {version:1,id:PILOTS[id]?id:'M4',view:'prep',phase:'learn',index:0,values:{},input:'',error:null,hints:0,helpCount:0,mistakes:0,expanded:false,preferDirect:false,solved:false,rows:[],examRows:[],done:{},active:false,paused:false,assisted:false,interrupted:false,elapsed:0,examResult:null,hasSession:false,repair:false,repairDone:false}; }
export function question(s) { return bank.courses[s.id][s.phase==='learn'?0:s.phase==='exam'?11+s.index:1+s.index]; }
export function level(s) {if(s.phase==='exam')return 3;if(s.expanded)return 1;if(s.phase==='learn'||s.index<2)return 0;if(s.index<4)return 1;if(s.index>=8||s.index>=6&&s.preferDirect)return 3;return 2;}
export function parts(s) { const q=question(s);return s.id==='M4'?{n:q.numbers[0],product:q.numbers[0]*10}:{a:q.numbers[0],b:q.numbers[1],c:q.numbers[2],op:s.id==='X2-add'?'+':'−',product:q.numbers[1]*q.numbers[2]}; }
export function timing(s) {const q=question(s);return {target:q.targetMs,budget:Math.max(3000,Math.round(2600*q.d))};}
export function explanation(s) {const p=parts(s),q=question(s);return s.id==='M4'?[`11 = 10 + 1`,`${p.n} × 10 = ${p.product}`,`${p.product} + ${p.n} = ${q.answer}`]:[`${p.b} × ${p.c} = ${p.product}`,`${p.a} ${p.op} ${p.product} = ${q.answer}`];}
export function task(s) {
  if(s.solved)return null;
  const q=question(s),p=parts(s),l=level(s),has=k=>Object.hasOwn(s.values,k);
  if(l===3)return {id:'final',label:'Tự tính cả câu',expression:q.prompt,answer:q.answer,
    hints:s.id==='M4'?[`11 = 10 + 1. Nhân ${p.n} với 10, rồi cộng thêm ${p.n}.`,explanation(s).slice(1).join('; ')]:[`Tính ${p.b} × ${p.c} trước, rồi ${p.op==='+'?'cộng':'trừ'}.`,explanation(s).join('; ')],error:'Chưa khớp. Bạn có thể mở lại cấu trúc để tính từng phần.'};
  if(s.id==='M4') {
    if(l<2&&!has('product'))return {id:'product',label:l===0?'Lấy 10 lần số ban đầu':'Tính phần nhân 10',expression:`${p.n} × 10`,answer:p.product,hints:[`Nhân 10: giữ số ${p.n}, thêm 0 bên phải.`,`${p.n} × 10 = ${p.product}.`],error:`Mình đang nhân ${p.n} với 10. Đây là lấy 10 lần, chưa cộng thêm một lần.`};
    if(l===0&&!has('one'))return {id:'one',label:'Một lần nữa là thêm bao nhiêu?',expression:`${p.n} × 1`,answer:p.n,hints:[`Một lần số ban đầu vẫn là ${p.n}.`,`${p.n} × 1 = ${p.n}.`],error:`Chỉ thêm một lần số ban đầu ${p.n}, chưa cộng với phần nhân 10.`};
    return {id:'final',label:l===0?`Thêm một lần ${p.n} để đủ 11 lần`:l===1?'Cộng thêm số ban đầu':'Nhẩm phần nhân 10 rồi cộng lại',expression:l<2?`${s.values.product} + ${p.n}`:q.prompt,answer:q.answer,hints:[`Thêm chính số ${p.n}, không thêm 11.`,explanation(s).slice(1).join('; ')],error:`Cần cộng thêm toàn bộ ${p.n}. Kiểm tra phần đơn vị rồi phần chục.`};
  }
  if(l>0&&!has('selected'))return {id:'select',label:'Chạm vào cụm cần tính trước',answer:'multiply',hints:['Nhân được ưu tiên trước cộng/trừ.',`Chọn cụm ${p.b} × ${p.c}.`],error:`Chưa tính ${p.a} ${p.op} ${p.b} lúc này. Hãy tìm cụm nhân trước.`};
  if(l<2&&!has('product'))return {id:'product',label:'Tính cụm nhân trước',expression:`${p.b} × ${p.c}`,answer:p.product,hints:[`Lấy ${p.b} lần ${p.c}; giữ ${p.a} và dấu ${p.op} ở chỗ cũ.`,`${p.b} × ${p.c} = ${p.product}.`],error:`Chưa khớp với ${p.b} × ${p.c}. Mình chỉ tính cụm đang được chọn.`};
  return {id:'final',label:l<2?'Thay kết quả vào, tính nốt':'Nhẩm cụm đã chọn rồi tính cả câu',expression:l<2?`${p.a} ${p.op} ${s.values.product}`:q.prompt,answer:q.answer,hints:[`Nhân ${p.b} × ${p.c} trước, sau đó ${p.a} ${p.op} kết quả ấy.`,explanation(s).join('; ')],error:`Giữ dấu ${p.op} của đề. Tính cụm nhân trước rồi mới ${p.op==='+'?'cộng':'trừ'}.`};
}
function fresh(s,extra={}) {return {...s,values:{},input:'',error:null,hints:0,helpCount:0,mistakes:0,expanded:false,solved:false,active:false,paused:false,assisted:false,interrupted:false,elapsed:0,examResult:null,repair:false,repairDone:false,...extra};}
export function canDirect(s) {return s.phase==='practice'&&s.index>=6&&s.index<8&&level(s)!==3&&!s.input&&!Object.keys(s.values).length&&!s.solved;}
export function reducer(s,a) {
  const running=s.view==='run';
  switch(a.type) {
    case 'PREP':return {...s,view:'prep',active:false,paused:s.phase==='exam'&&!s.examResult,interrupted:s.interrupted||s.phase==='exam'&&s.hasSession};
    case 'RESUME_RUN':return s.hasSession?{...s,view:'run'}:s;
    case 'START':return ['learn','practice','exam'].includes(a.phase)?fresh(s,{view:'run',phase:a.phase,index:0,preferDirect:false,rows:[],examRows:[],hasSession:true,simulated:false}):s;
    case 'JUMP':return fresh(s,{view:'run',phase:'practice',index:Math.max(0,Math.min(9,a.index)),rows:[],preferDirect:false,simulated:true,hasSession:true});
    case 'KEY': {
      if(!running||s.solved||s.examResult&&(!s.repair||s.repairDone)||s.paused||s.phase==='exam'&&!s.active&&!s.repair||task(s)?.id==='select')return s;
      const prev=s.error?'':s.input;
      return {...s,input:a.key==='clear'?'':a.key==='del'?prev.slice(0,-1):/^\d$/.test(a.key)?(prev+a.key).slice(0,5):prev,error:null};
    }
    case 'CHOOSE': {
      if(!running||task(s)?.id!=='select')return s;
      return a.value==='multiply'?{...s,values:{...s.values,selected:true},error:null,input:'',hints:0}:{...s,error:task(s).error,mistakes:s.mistakes+1};
    }
    case 'SUBMIT': {
      if(!running||s.solved||s.paused)return s;
      const value=a.answer===undefined?s.input:String(a.answer);if(!/^\d{1,5}$/.test(value))return s;
      if(s.examResult)return s.repair&&!s.repairDone?{...s,input:value,repairDone:Number(value)===question(s).answer,error:Number(value)===question(s).answer?null:'Chưa khớp. Hãy xem lại các dòng thay thế ở trên.'}:s;
      if(s.phase==='exam'&&!s.active)return s;
      if(s.phase==='exam') {
        const t=timing(s),elapsed=Math.max(0,a.elapsed??s.elapsed),correct=Number(value)===question(s).answer;
        const kind=!correct?'wrong':s.assisted?'assisted':s.interrupted?'interrupted':elapsed>=t.budget?'timeout':elapsed>=t.target?'slow':'qualified';
        return {...s,input:value,active:false,elapsed,examResult:{kind,qualified:kind==='qualified',typed:value,elapsed,q:question(s)}};
      }
      const t=task(s);if(t.id==='select')return s;
      if(Number(value)!==t.answer)return {...s,input:value,error:t.error,mistakes:s.mistakes+1};
      return {...s,values:{...s.values,[t.id]:Number(value)},input:'',error:null,hints:0,solved:t.id==='final'};
    }
    case 'HINT':if(!running||s.solved||s.examResult)return s;return {...s,hints:Math.min(s.hints+1,2),helpCount:s.helpCount+1,assisted:s.assisted||s.phase==='exam',paused:s.phase==='exam'||s.paused,active:s.phase==='exam'?false:s.active};
    case 'EXPAND':if(!running||s.solved||s.phase==='exam')return s;return {...s,expanded:true,input:'',error:null,hints:0,helpCount:s.helpCount+1};
    case 'DIRECT':return canDirect(s)?{...s,preferDirect:true,input:'',error:null,hints:0}:s;
    case 'NEXT': {
      if(!running||!s.solved||s.phase==='exam')return s;
      if(s.phase==='learn')return {...s,view:'learnDone',hasSession:false,done:{...s.done,learn:true}};
      const rows=[...s.rows,{index:s.index,level:level(s),mistakes:s.mistakes,hints:s.helpCount,expanded:s.expanded,q:question(s)}];
      return s.index===9?{...s,view:'practiceDone',rows,hasSession:false}:fresh(s,{index:s.index+1,rows});
    }
    case 'BEGIN':return running&&s.phase==='exam'&&!s.examResult?{...s,active:true,paused:false}:s;
    case 'PAUSE':return running&&s.phase==='exam'&&s.active&&!s.examResult?{...s,active:false,paused:true,interrupted:true,elapsed:a.elapsed??s.elapsed}:s;
    case 'TIMEOUT':return running&&s.phase==='exam'&&s.active&&!s.examResult?{...s,active:false,elapsed:timing(s).budget,examResult:{kind:'timeout',qualified:false,typed:s.input||null,elapsed:timing(s).budget,q:question(s)}}:s;
    case 'REPAIR':return s.examResult&&!s.examResult.qualified?{...s,repair:true,input:'',error:null}:s;
    case 'EXAM_NEXT': {
      if(!running||!s.examResult)return s;
      const examRows=[...s.examRows,s.examResult];
      return s.index===19?{...s,view:'result',examRows,hasSession:false,done:{...s.done,exam:!s.simulated&&examRows.filter(r=>r.qualified).length>=18||s.done.exam}}:fresh(s,{index:s.index+1,examRows});
    }
    default:return s;
  }
}
export function restore(raw,id) {
  try {const x=JSON.parse(raw);if(x?.version!==1||x.id!==id||!['prep','run','learnDone','practiceDone','result'].includes(x.view)||!['learn','practice','exam'].includes(x.phase)||!Number.isInteger(x.index)||x.index<0||x.index>=(x.phase==='exam'?20:10))return initial(id);
    return {...initial(id),...x,...(x.phase==='exam'&&x.view==='run'&&!x.examResult?{active:false,paused:true,interrupted:true}: {})};
  } catch {return initial(id);}
}
