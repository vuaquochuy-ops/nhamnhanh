/** Một khảo sát mở tại một thời điểm; không chồng popup A và khảo sát quay lại. */
let owner: symbol | null = null;
export function acquireSurveyOverlay(key: symbol) { if (owner && owner !== key) return false; owner = key; return true; }
export function releaseSurveyOverlay(key: symbol) { if (owner === key) owner = null; }
