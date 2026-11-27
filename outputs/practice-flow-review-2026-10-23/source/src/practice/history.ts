import {questionKey} from '../engine/questionHistory';
import type {ModeId} from '../engine/modes';
import type {Attempt} from './model';
import type {PracticeHistory} from '../net/practiceHistory';
export {emptyHistory,type PracticeHistory,type HistorySuggestion} from '../net/practiceHistory';
export function historySuggestions(history:PracticeHistory,attempts:Attempt[],scope:ModeId|'all',now=Date.now()){
 return history.suggestions.filter(s=>(scope==='all'||s.mode===scope)&&s.latest>=now-30*86400000&&s.latest<=now&&
  // New independent observations replace the older, less precise signal. Do not feed counts into assessment.
  new Set(attempts.filter(a=>a.mode===s.mode&&a.skill===s.skill&&a.at>s.latest&&a.at<=now&&!a.hint&&!a.inputError&&!a.exactRetry&&!a.interrupted&&['correct','wrong'].includes(a.status)).map(a=>questionKey(a.q))).size<6);
}
