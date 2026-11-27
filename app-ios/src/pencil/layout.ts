/** Match the existing 180pt writing area; anchor controls to the actual equals column. */
export function pencilControlLayout(fontSize:number){
  const paperHeight=180,buttonSize=64,gap=16,baselineBottom=32,hintBottom=baselineBottom+8;
  const equalsWidth=fontSize*0.65,lineHeight=Math.ceil(fontSize*1.2);
  const equalsTop=(paperHeight-lineHeight)/2;
  const buttonTop=equalsTop+lineHeight+gap,statusTop=buttonTop+buttonSize+8;
  return {paperHeight,buttonSize,baselineBottom,hintBottom,equalsWidth,lineHeight,equalsTop,buttonTop,statusTop,height:Math.max(280,statusTop+44)};
}
