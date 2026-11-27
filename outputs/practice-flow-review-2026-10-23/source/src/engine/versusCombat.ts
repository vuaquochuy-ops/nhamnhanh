/** Luật chiến đấu vs7; đề và adaptive vẫn dùng nguyên thang vs6. */
export const COMBAT_RULES={hp:100,damage:8,heal:8,healEvery:5,wrongEnergy:10,wrongHp:4,danger:24} as const;
export const VERSUS_EXPERIMENT='versus-combat-v1';
export type VersusArm='control'|'combat'|'legacy'|'unassigned'|'preview';
export function energyGain(combo:number){return combo>=15?100:combo>=10?70:combo>=5?45:30;}
export interface CombatPlayer {hp:number;energy:number;hits:number;damage:number;received:number;selfDamage:number;healed:number;minHp:number;dangerMs:number;escapes:number;maxDeficit:number;}
export interface CombatEvent {i:number;ok:boolean;combo:number;gain:number;lost:number;attack:number;damage?:number;heal:number;selfDamage:number;}
export interface CombatState {players:[CombatPlayer,CombatPlayer];at:number;over:boolean;winner:0|1|null;}
export function newCombat():CombatState{
 const player=():CombatPlayer=>({hp:100,energy:0,hits:0,damage:0,received:0,selfDamage:0,healed:0,minHp:100,dangerMs:0,escapes:0,maxDeficit:0});
 return {players:[player(),player()],at:0,over:false,winner:null};
}
export function tickCombat(s:CombatState,at:number){const dt=Math.max(0,at-s.at);for(const p of s.players)if(p.hp>0&&p.hp<=24)p.dangerMs+=dt;s.at=Math.max(s.at,at);}
/** Server gom thao tác cùng mili giây: hồi có trần trước, rồi nhận đòn đồng thời. */
export function stepCombat(s:CombatState,at:number,actions:{i:0|1;ok:boolean;combo:number}[]):CombatEvent[]{
 if(s.over)return [];tickCombat(s,at);const incoming=[0,0],wasDanger=s.players.map(p=>p.hp<=24),events:CombatEvent[]=[];
 for(const a of actions){const p=s.players[a.i],e:CombatEvent={...a,gain:0,lost:0,attack:0,heal:0,selfDamage:0};
  if(a.ok){e.gain=energyGain(a.combo);p.energy+=e.gain;
   if(a.combo%5===0){e.heal=Math.min(8,100-p.hp);p.hp+=e.heal;p.healed+=e.heal;}
   if(p.energy>=100){p.energy-=100;p.hits++;e.attack=8;incoming[1-a.i]+=8;}
  }else{e.lost=Math.min(10,p.energy);p.energy-=e.lost;e.selfDamage=Math.min(4,p.hp);incoming[a.i]+=4;p.selfDamage+=e.selfDamage;}
  events.push(e);
 }
 for(let i=0;i<2;i++){const p=s.players[i],op=s.players[1-i],self=events.filter(e=>e.i===i).reduce((n,e)=>n+e.selfDamage,0);
  const received=Math.min(Math.max(0,p.hp-self),incoming[i]-self);p.received+=received;op.damage+=received;
  const attack=events.find(e=>e.i===1-i&&e.attack);if(attack)attack.damage=received;
  p.hp=Math.max(0,p.hp-incoming[i]);p.minHp=Math.min(p.minHp,p.hp);if(wasDanger[i]&&p.hp>24)p.escapes++;
 }
 for(let i=0;i<2;i++)s.players[i].maxDeficit=Math.max(s.players[i].maxDeficit,s.players[1-i].hp-s.players[i].hp);
 if(s.players.some(p=>p.hp===0)){s.over=true;s.winner=s.players[0].hp===s.players[1].hp?null:s.players[0].hp>0?0:1;}
 return events;
}
