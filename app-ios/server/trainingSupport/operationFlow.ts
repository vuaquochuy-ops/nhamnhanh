import type {OperationItem,OperationMethod,OperationSessionView,OperationStage} from '../../src/training/operationTypes';
import type {TrainingState} from '../../src/training/types';

export function firstUnpassed(stages:OperationStage[],completed:string[],from=0){
  return stages.findIndex((s,i)=>i>=from&&!completed.includes(s.id));
}
export function defaultMethod(item:OperationItem,data:TrainingState){
  const remembered=data.operationPreferences?.[item.id];
  return item.methods.find(m=>m.id===remembered)
    ??item.methods.find(m=>(data.operationProgress?.[item.id]?.[m.id]?.length??0)>0)
    ??item.methods[0];
}
export function defaultEntry(item:OperationItem,method:OperationMethod,data:TrainingState,guided=false){
  const index=firstUnpassed(method.stages,data.operationProgress?.[item.id]?.[method.id]??[]);
  return method.stages[index<0?(guided?method.stages.length-1:0):index].id;
}
export function savedForStep(data:TrainingState,skill:string,methodId:string,stageId:string,context?:{source:'free'|'guided';targetGame:'sprint'|'blitz'|'zen'}){
  return [data.operationSession,...(data.operationSaved??[])].filter((s):s is OperationSessionView=>
    !!s&&s.phase!=='done'&&s.phase!=='empty'&&s.contentVersion===data.operationContentVersion&&s.skill===skill&&s.methodId===methodId&&s.stages[s.stageIndex]?.id===stageId&&(!context||context.source==='free'||(s.source==='guided'&&s.targetGame===context.targetGame))
  ).sort((a,b)=>a.id===data.operationSession?.id?-1:b.id===data.operationSession?.id?1:(b.createdAt??0)-(a.createdAt??0))[0];
}
export function itemProgress(item:OperationItem,data:TrainingState){
  const total=item.methods.reduce((n,m)=>n+m.stages.length,0);
  const passed=item.methods.reduce((n,m)=>n+m.stages.filter(s=>data.operationProgress?.[item.id]?.[m.id]?.includes(s.id)).length,0);
  return {total,passed};
}
export function benchmarkText(stage:OperationStage){
  const sec=(ms:number)=>`${(ms/1000).toFixed(2).replace(/0$/,'').replace('.',',')} giây`;
  return stage.maxTargetMs===stage.targetMs?`Mỗi câu dưới ${sec(stage.targetMs)}`:`Mốc từng câu: ${sec(stage.targetMs)} – ${sec(stage.maxTargetMs)}`;
}

export function feedbackLabel(feedback:OperationSessionView['feedback']){
 if(feedback?.qualified)return 'Đúng, kịp!';
 if(feedback?.assisted)return 'Đã xem hướng dẫn';
 if(feedback?.unanswered)return 'Hết giờ!';
 if(!feedback?.correct)return 'Sai rồi!';
 if(feedback.timingValid===false)return 'Đúng · gián đoạn';
 return 'Đúng, quá mốc!';
}

export function methodName(method:OperationMethod){
  if(method.id.startsWith('percent-'))return `Nhẩm ${method.id.slice(8)}%`;
  if(method.id==='times5'||method.id==='times25')return method.id==='times5'?'Nhân 5':'Nhân 25';
  if(method.id==='change-tăng'||method.id==='change-giảm')return method.id==='change-tăng'?'Tăng phần trăm':'Giảm phần trăm';
  return method.lesson?.prompt??method.title;
}
