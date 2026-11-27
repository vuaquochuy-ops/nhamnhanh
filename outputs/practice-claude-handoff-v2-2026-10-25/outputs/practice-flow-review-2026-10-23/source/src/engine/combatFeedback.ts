import type {CombatEvent} from './versusCombat';
/** Chỉ mô tả đòn đã chấm ở server; giữ máu tại thời điểm sự kiện, không lấy snapshot về sau. */
export function combatImpactText(events:CombatEvent[],mine:number,hp:number,opponentHp:number){
 if(mine<0)return '';
 const own=events.find(e=>e.i===mine),other=events.find(e=>e.i!==mine),lines:string[]=[];
 if(own?.attack)lines.push(`Đánh −${own.damage??own.attack} máu · Đối thủ còn ${opponentHp}/100`);
 if(other?.attack)lines.push(`Bị đánh −${other.damage??other.attack} máu · Bạn còn ${hp}/100`);
 if(own?.heal)lines.push(`Hồi +${own.heal} máu · Bạn có ${hp}/100`);
 if(own?.selfDamage)lines.push(`−${own.selfDamage} máu · Bạn còn ${hp}/100`);
 return lines.join('\n');
}
