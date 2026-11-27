/** Phiên đo bổ sung, không thay mã phiên và các bảng engagement cũ. */
export const ACTIVATION_VERSION='activation-v1';
export const ACTIVATION_IDLE_MS=30*60*1000;
// 17/11/2026: Đấu hạng và Học Hành là màn chơi thật, được tính vào phễu lần chơi đầu từ nhãn app 2026-11-17-ranked-hoc-tracking.
export const GAME_SCREENS=new Set(['sprint-ready','menu','entry','game','result','leaderboard','versus','group','challenge','ranked','hoc-hanh']);
export interface ActivationSessionState {session:string;lastActivity:number;firstSession:string;firstAt:number}
const hex=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
export function readActivationState(raw:string|null):ActivationSessionState|null {
 try{const s=JSON.parse(raw??'null');return s&&hex(s.session)&&hex(s.firstSession)&&Number.isSafeInteger(s.firstAt)&&s.firstAt>0&&Number.isSafeInteger(s.lastActivity)&&s.lastActivity>=s.firstAt?s:null;}catch{return null;}
}
export class ActivationClock {
 constructor(public state:ActivationSessionState|null,private nextId:()=>string){}
 touch(at:number){
  if(!this.state)this.state={session:this.nextId(),lastActivity:at,firstSession:'',firstAt:at};
  else if(at-this.state.lastActivity>=ACTIVATION_IDLE_MS)this.state={...this.state,session:this.nextId()};
  this.state.lastActivity=Math.max(this.state.lastActivity,at);
  if(!this.state.firstSession)this.state.firstSession=this.state.session;
  return this.state;
 }
}
