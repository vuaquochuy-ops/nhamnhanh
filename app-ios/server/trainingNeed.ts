/** Shared policy math for current and historical observations. */
export const BLITZ_SELECTION_POLICY='blitz-balanced-selection-v1';
export const BLITZ_NEED_THRESHOLD=0.05;
const Z = 1.6448536269514722;
export function wilson90(k:number,n:number) {
  if (!n || !k) return 0;
  const p=k/n,z2=Z*Z;
  return Math.max(0,(p+z2/(2*n)-Z*Math.sqrt(p*(1-p)/n+z2/(4*n*n)))/(1+z2/n));
}
/** Exact integral of Wilson exceedance across normalized delay thresholds. */
export function speedNeed(delays:number[]) {
  const sorted=delays.filter(d=>d>0).sort((a,b)=>a-b);
  let previous=0,score=0;
  sorted.forEach((d,i)=>{score+=(d-previous)*wilson90(sorted.length-i,delays.length);previous=d;});
  return score;
}
