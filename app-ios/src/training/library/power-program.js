import{lessonProgram}from'./lesson-program.js';
export function cubeProgram(q,values){
 // Preserve a legacy question that already has internal multiplication work.
 if(Object.keys(values).some(id=>id.startsWith('n1__')))return lessonProgram('S5',q);
 const a=Number(q.prompt.match(/\d+/)[0]);
 return [
  {id:'cube_square',op:'mul',args:[a,a],dependsOn:[],expression:`${a} × ${a}`,value:a*a,label:'Bước 1 · Tính số khối trong một tầng',why:`Một tầng có ${a} hàng, mỗi hàng ${a} khối. Nhân ${a} với ${a}.`,role:'compute',trivial:false},
  {id:'n1',op:'mul',args:['cube_square',a],dependsOn:['cube_square'],expression:`{cube_square} × ${a}`,value:q.answer,label:`Bước 2 · Ghép ${a} tầng bằng nhau`,why:`Lấy số khối trong một tầng nhân với ${a} tầng.`,role:'compute',trivial:false},
 ];
}
