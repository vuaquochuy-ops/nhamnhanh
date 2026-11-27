import {Platform} from 'react-native';
import {homescreenCardEligible,homescreenPromptEligible,type BrowserContext} from '../engine/homescreen';

const KEY='homescreen:state:v1';
type InstallState={completed:number;later:number;closed:boolean;installed:boolean;fromApp:boolean;prompted:boolean;cardEligible:boolean;suppressed:boolean};
let state:InstallState={completed:0,later:0,closed:false,installed:false,fromApp:false,prompted:false,cardEligible:false,suppressed:false};
const listeners=new Set<()=>void>();
export const subscribeHomescreen=(f:()=>void)=>{listeners.add(f);return()=>{listeners.delete(f);};};
const count=(value:number)=>Number.isSafeInteger(value)?Math.max(0,value):0;
function readState(){
 if(Platform.OS!=='web')return;
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)??'null');
  if(saved)state={
   completed:Math.max(state.completed,count(saved.completed)),
   later:Math.max(state.later,count(saved.later)),
   closed:state.closed||saved.closed===true,
   installed:state.installed||saved.installed===true,
   fromApp:state.fromApp||saved.fromApp===true,
   prompted:state.prompted||saved.prompted===true||count(saved.later)>0,
   cardEligible:state.cardEligible||saved.cardEligible===true,
   suppressed:state.suppressed||saved.suppressed===true,
  };
 }catch{}
}
export const warmHomescreen=readState;
export const installState=()=>state;
function update(change:Partial<InstallState>){
 state={...state,...change};
 try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}
 listeners.forEach(f=>f());
}
export function closeHomescreenCard(){readState();update({closed:true});}
export function laterHomescreen(){readState();update({later:Math.min(2,state.later+1)});}
export function markHomescreenInstalled(){readState();update({installed:true});}
export function markHomescreenFromApp(){readState();update({fromApp:true});}
export function incrementHomescreenRounds(){readState();update({completed:state.completed+1});}
export function claimHomescreenPrompt(context:BrowserContext){
 readState();
 if(!homescreenPromptEligible({context,...state}))return false;
 update({prompted:true});
 return true;
}
export function claimHomescreenCardEligibility(context:BrowserContext){
 readState();
 if(state.cardEligible||!homescreenCardEligible({context,...state}))return false;
 update({cardEligible:true});
 return true;
}

export function claimHomescreenSuppression(context:BrowserContext){
 readState();if(state.suppressed||state.completed<2||state.installed||!['safari','chrome-android'].includes(context))return null;
 const reason=state.fromApp?'from_app':state.closed?'closed':state.prompted||state.later>0?'prompted':null;
 if(reason)update({suppressed:true});return reason;
}
