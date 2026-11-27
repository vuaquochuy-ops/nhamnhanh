import {play,isSoundOn} from './sounds';
import {duckMusic} from './music';
import {answerFeedback,failureFeedback} from './feedback';
import type {AnswerOutcome} from '../engine/run';
/** Nạp phát ngay khi chấm; bắn/va chạm/hồi theo sự kiện server, không nhân đôi khi nhận snapshot. */
export function duelAnswer(o:Pick<AnswerOutcome,'ok'|'combo'|'prevCombo'|'milestone'>,reason:'wrong'|'skip'='wrong'){
 if(o.ok)answerFeedback(o);else failureFeedback(o.prevCombo,reason);
}
export function duelImpact(kind:'shot'|'hit'|'heal'|'danger',combo=0){
 // Mốc combo chỉ giữ tiếng thưởng gốc, không chồng tiếng bắn/hồi lên cùng câu.
 if((kind==='shot'||kind==='heal')&&combo>0&&combo%5===0)return;
 if(kind==='shot'){const stage=combo>=15?4:combo>=10?3:combo>=5?2:1;play(`duelShot${stage}` as 'duelShot1',{volume:.28,priority:2});}
 else if(kind==='hit'){if(isSoundOn())duckMusic(150);play('duelHit',{volume:.55,priority:4});}
 else if(kind==='heal')play('duelHeal',{volume:.3,priority:2});
 else play('duelDanger',{volume:.25,priority:1});
}
