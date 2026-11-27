import { trackEngagement } from '../account/track';
import type { GroupSnapshot } from '../net/groupProtocol';
export function groupFlow(action:string,room?:GroupSnapshot|null,extra:Record<string,number|string>={}){
 trackEngagement('group_flow','group',{groupMeasure:'group-session-v1',groupAction:action,groupSession:room?.session?.id,groupRound:room?.status==='playing'&&room.session?room.session.id+':'+room.startAt:room?.session?.last?.id,groupRoundNo:room?.session?(room.session.rounds+(room.status==='playing'?1:0)):undefined,groupParticipants:room?.members.length,...extra});
}
