import {OperationPracticeScreen} from './OperationPracticeScreen';

// Goal selection is shared with the existing selectors. All player paths use operation practice.
export function TrainingScreen(props:{initialSkill?:string;measureSource?:'menu'|'result'|'internal';measureVisit?:string;sourcePlay?:string;onBack:()=>void;onPlay:(mode:'sprint'|'blitz'|'zen')=>void;owner:string|null}) {
 return <OperationPracticeScreen {...props}/>;
}
