/** Một khảo sát mở tại một thời điểm; không chồng popup A và khảo sát quay lại. */
let owner: symbol | null = null;
let kind:'survey'|'escape'='survey';
/** Legacy escape branch reserves Symbol('browser-escape'); optional kind keeps future callers explicit. */
export const escapeOverlayPending=()=>owner!==null&&(kind==='escape'||owner.description==='browser-escape');
const listeners=new Set<(busy:boolean)=>void>();
export const surveyOverlayBusy=()=>owner!==null;
export function subscribeSurveyOverlay(listener:(busy:boolean)=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
const notify=()=>{for(const listener of listeners)listener(owner!==null);};
export function acquireSurveyOverlay(key: symbol,priority:'survey'|'escape'='survey') { if (owner && owner !== key) return false; const changed=owner!==key;owner = key;kind=priority;if(changed)notify(); return true; }
export function releaseSurveyOverlay(key: symbol) { if (owner === key) {owner = null;notify();} }
