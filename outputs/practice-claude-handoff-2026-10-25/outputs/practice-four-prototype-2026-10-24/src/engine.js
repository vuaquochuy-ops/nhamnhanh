import {courses,stagesFor,makeBatch,classify} from './content.js';
export const initialState={view:'hub',id:'M4',stage:0,completed:{},learned:{},lesson:0,frame:0,task:0,learnPhase:'read',learnFeedback:null,input:'',rows:[],batch:[],index:0,status:'ready',feedback:null,help:false,repair:false,repairDone:false,assisted:false,valid:true,paused:false,review:null,finishLearn:false};
export const stageKey=s=>s.id+'/'+stagesFor(s.id)[s.stage].id;
export const lessonsFor=s=>s.id==='G_POWER_RECALL'?courses[s.id].lessons:[courses[s.id].lessons[s.stage]];
const resetInput={input:'',feedback:null,help:false,repair:false,repairDone:false,assisted:false,valid:true,paused:false};
export function reducer(s,a){switch(a.type){
 case 'COURSE':{const stages=stagesFor(a.id),next=stages.findIndex(t=>!s.completed[a.id+'/'+t.id]);return{...s,...resetInput,view:'prep',id:a.id,stage:next<0?stages.length-1:next};}
 case 'STAGE':return{...s,...resetInput,stage:a.index,view:'prep'};
 case 'HUB':return{...s,view:'hub'};
 case 'PREP':return{...s,view:'prep',paused:false,valid:s.view==='play'?false:s.valid};
 case 'LEARN':return{...s,...resetInput,view:'learn',lesson:a.lesson??0,frame:0,task:0,learnPhase:'read',learnFeedback:null,finishLearn:false};
 case 'FRAME':{const l=lessonsFor(s)[s.lesson];return{...s,frame:s.frame+1,learnPhase:s.frame+1>=l.frames.length?'try':'read',input:'',learnFeedback:null};}
 case 'LEARN_SUBMIT':{if(s.learnPhase!=='try'||s.learnFeedback?.correct)return s;const t=lessonsFor(s)[s.lesson].tasks[s.task];return{...s,input:a.answer,learnFeedback:{correct:Number(a.answer)===t.answer,showGuide:Number(a.answer)!==t.answer}};}
 case 'LEARN_HELP':return{...s,learnFeedback:{correct:false,showGuide:true}};
 case 'LEARN_RETRY':return{...s,input:'',learnFeedback:null};
 case 'TASK_NEXT':{if(!s.learnFeedback?.correct)return s;const ls=lessonsFor(s),l=ls[s.lesson];if(s.task+1<l.tasks.length)return{...s,input:'',task:s.task+1,learnFeedback:null};const learned={...s.learned,[s.id+'/'+l.id]:true};if(s.lesson+1<ls.length)return{...s,learned,input:'',lesson:s.lesson+1,frame:0,task:0,learnPhase:'read',learnFeedback:null};return{...s,learned,learnPhase:'done',input:'',learnFeedback:null};}
 case 'START':return{...s,...resetInput,view:'play',batch:a.batch??makeBatch(s.id,stagesFor(s.id)[s.stage].id),runCourse:s.id,runStage:s.stage,rows:[],index:0,status:'ready',review:null,simulated:false};
 case 'CONTINUE':return{...s,view:'play',id:s.runCourse,stage:s.runStage,paused:s.status==='active',valid:false};
 case 'GO':if(s.status!=='ready')return s;return{...s,...resetInput,status:'active'};
 case 'INPUT':return{...s,input:a.value};
 case 'HELP':if(s.status!=='active')return s;return{...s,help:true,assisted:true,status:'help',valid:false};
 case 'HELP_TRY':return{...s,help:false,status:'active',assisted:true,valid:false,input:''};
 case 'SUBMIT':{if(s.status!=='active'||s.paused)return s;const row=classify(s.batch[s.index],a.answer,a.elapsed,s.assisted,s.valid);return{...s,input:a.answer??'',rows:[...s.rows,row],feedback:row,status:'feedback',help:false};}
 case 'REPAIR':return{...s,repair:true,repairDone:false,input:''};
 case 'REPAIR_SUBMIT':return{...s,input:a.answer,repairDone:Number(a.answer)===s.batch[s.index].answer};
 case 'SIMULATE':{if(!['active','ready'].includes(s.status))return s;const q=s.batch[s.index],row=classify(q,a.kind==='timeout'?null:a.kind==='wrong'?String(q.answer+1):String(q.answer),a.kind==='timeout'?q.budgetMs:a.kind==='slow'?q.targetMs+100:100,false,true);return{...s,rows:[...s.rows,row],feedback:row,status:'feedback',paused:false,input:row.typed??'',simulated:true,help:false};}
 case 'PREVIEW_RESULT':{const batch=makeBatch(s.id,stagesFor(s.id)[s.stage].id),rows=batch.map((q,i)=>classify(q,String(q.answer+(i<a.score?0:1)),100,false,true));return{...s,...resetInput,batch,rows,index:19,view:'result',status:'feedback',simulated:true,feedback:null,review:null};}
 case 'NEXT':{if(s.status!=='feedback')return s;if(s.index===19){const pass=s.rows.filter(r=>r.qualified).length>=18&&!s.simulated;return{...s,view:'result',completed:pass?{...s.completed,[stageKey(s)]:true}:s.completed,review:null};}return{...s,...resetInput,index:s.index+1,status:'ready'};}
 case 'PAUSE':return s.status==='active'?{...s,paused:true,valid:false}:s;
 case 'RESUME':return{...s,paused:false};
 case 'REVIEW':return{...s,review:a.kind};
 case 'CLEAR':return structuredClone(initialState);
 default:return s;
}}
