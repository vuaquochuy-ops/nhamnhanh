export const SQUARE_IDS=['SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square'];
// Keep an in-progress original recipe intact until its current question ends.
export const hasLegacySquareWork=(q,values)=>!Object.keys(values).some(k=>k.startsWith('sq_'))&&q.nodes.some(n=>Object.hasOwn(values,n.id));
export function squareProgram(q,values={}){
 if(hasLegacySquareWork(q,values))return q.nodes;
 const whole=Number(q.prompt.match(/\d+/)[0]),base=Math.floor(whole/10)*10,gap=whole-base;
 if(!gap)return q.nodes;
 const out=[],known={};
 const add=(id,op,args,expression,label,why)=>{const [a,b]=args.map(x=>typeof x==='string'?known[x]:x),value=op==='sub'?a-b:op==='mul'?a*b:a+b;known[id]=value;out.push({id,op,args,expression,label,why,value,role:'compute',dependsOn:args.filter(x=>typeof x==='string'),trivial:false});};
 add('sq_gap','sub',[whole,base],`${whole} − ${base}`,'Tìm phần hơn mốc chục','Chia mỗi cạnh thành mốc chục và phần hơn.');
 add('sq_base','mul',[base,base],`${base} × ${base}`,'Tính ô vuông mốc','Kết quả đi vào ô vuông lớn.');
 add('sq_right','mul',[base,'sq_gap'],`${base} × {sq_gap}`,'Tính dải chữ nhật bên phải','Dải bên phải có hai cạnh là mốc chục và phần hơn.');
 add('sq_bottom','mul',[base,'sq_gap'],`${base} × {sq_gap}`,'Tính dải chữ nhật phía dưới','Dải dưới bằng dải bên phải: tính thêm một lần, rồi điền vào mảnh này.');
 add('sq_corner','mul',['sq_gap','sq_gap'],'{sq_gap} × {sq_gap}','Tính ô vuông góc','Ô góc có cả hai cạnh bằng phần hơn.');
 add('sq_pair','add',['sq_base','sq_right'],'{sq_base} + {sq_right}','Ghép ô vuông mốc và dải bên phải','Cộng diện tích hai mảnh đã tìm.');
 add('sq_three','add',['sq_pair','sq_bottom'],'{sq_pair} + {sq_bottom}','Thêm dải chữ nhật phía dưới','Hai dải bằng nhau nhưng là hai mảnh riêng, cần cộng đủ cả hai.');
 add(q.nodes.at(-1).id,'add',['sq_three','sq_corner'],'{sq_three} + {sq_corner}','Thêm ô góc để đủ bình phương','Cộng đủ bốn mảnh để có diện tích cả hình vuông.');
 return out;
}
