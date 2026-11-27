import type {useVersus} from '../../net/useVersus';
import {LegacyVersusGameView} from './LegacyVersusGameView';
import {CombatGame} from './CombatGame';
import {VERSUS_RULESET} from '../../engine/modes';
export function VersusGameView(props:{v:ReturnType<typeof useVersus>;onForfeit:()=>void;desktop?:boolean;safety?:React.ReactNode}){return props.v.rules===VERSUS_RULESET?<CombatGame {...props}/>:<LegacyVersusGameView {...props}/>;}
