import {OperationPracticeScreen} from './OperationPracticeScreen';
import {PracticeLibrary} from './PracticeLibrary.web';
export function TrainingScreen(props:{measureSource?:'menu'|'result'|'internal';measureVisit?:string;sourcePlay?:string;onBack:()=>void;onPlay:(mode:'sprint'|'blitz'|'zen')=>void;owner:string|null}){
 // Existing sessions and fixture tools remain accessible without migrating or resetting them.
 return process.env.EXPO_PUBLIC_APP_ENV==='staging'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('practiceLegacy')==='1'?<OperationPracticeScreen {...props}/>:<PracticeLibrary {...props}/>;
}
