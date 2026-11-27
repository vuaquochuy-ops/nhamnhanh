export const DIVISION_CHOICE_IDS=['D4','D4a','D5','D6','D7'];
// Use the nearest round factor below the whole, leaving a smaller final division.
// The snapshot's exampleFactor capped the factor at 3 × scale; it is historical.
export function divisionAnchor(q){
 const {a,b,scale}=q.config;
 return Math.max(1,Math.floor((a-1)/(b*scale))*scale);
}
export function trialFactors(q){
 const step=q.config.scale,start=Math.max(step,divisionAnchor(q)-step);
 return [start,start+step,start+2*step];
}
export const trialOptions=(q,values)=>trialFactors(q).map(factor=>{
 const id='trial'+factor,value=values[id];
 return {id,factor,value,label:`${q.config.b} × ${factor} = ${value}`,valid:Number.isFinite(value)&&value>0&&value<=q.config.a};
});
export function remainderProgram(q){
 const {a,b}=q.config;
 return [{...q.nodes[0],automatic:true},{...q.nodes[1],dependsOn:[],role:'identify',expression:`Bội của ${b}`,label:`Tìm bội lớn nhất của ${b} không vượt ${a}`,why:`Tìm một tích của ${b} không vượt ${a}. Nếu thêm ${b} nữa thì phải vượt ${a}.`},q.nodes[2]];
}
