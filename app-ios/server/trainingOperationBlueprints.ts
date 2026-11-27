/** Authored curriculum changes, not a runtime fallback when a player runs out of questions. */
export const OPERATION_GROUPS = [
  {id:'G_POWER_RECALL',title:'Nhớ lũy thừa cơ bản',kind:'power-recall',
    members:['S1','S3','S5'],
    rule:'Luyện nhớ bình phương 3–12, các lũy thừa 2⁷–2¹¹ và lập phương 3–10.'},
  {id:'G_ROOT_RECALL',title:'Nhận căn chính phương · 6–50',kind:'root-recall',
    members:['S2','S6','S8'],
    rule:'Tìm căn của các số chính phương có căn từ 6 đến 50.'},
  {id:'G_SQUARE_METHOD',title:'Bình phương từ mốc · 13–50',kind:'square-from-base',
    members:['S4','S7'],
    rule:'Tính bình phương 13–50 bằng cách tách quanh mốc 10 hoặc 25.'},
] as const;

export function resolveOperationScope(skill:string,methodId?:string){
  const group=OPERATION_GROUPS.find(g=>(g.members as readonly string[]).includes(skill));
  return {skill:group?.id??skill,methodId};
}
export function operationMembers(skill:string):string[]{
  const group=OPERATION_GROUPS.find(g=>g.id===skill);
  return group?[...group.members]:[skill];
}

/** Retain the full recipe for help/budget, but teach only meaningful independent stages. */
export function authoredStageIds(skill:string,method:string):string[]|null {
  const stages:Record<string,string[]>={
    C2:[],M3:[],M4a:[],
    M7:['product-0'],M8:['gap','combine'],
    D4:['estimate','left','units'],
    X7:['difference'],X9:['rootl','root'],
    G_SQUARE_METHOD:['delta','cross','square','partial'],
  };
  if(Object.hasOwn(stages,skill))return stages[skill];
  if(skill==='M5'&&method==='times25')return ['quarter'];
  if(skill==='P4')return method==='percent-5'?['ten']:['ten','five'];
  if(skill==='X8')return method==='−(power(n),root(n))'?['root']:['rootl','root'];
  if(skill==='T1')return method==='−(power(n),×(n,n))'?['rootl','rootr','root']:['rootr','root'];
  return null;
}
