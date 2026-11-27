/** Same Web Animations policy as the approved game; no native module import in the DOM bundle. */
export function animateWebNode(node:HTMLElement|null,frames:Keyframe[],options:KeyframeAnimationOptions,essential=false){
  if(!node?.animate)return null;
  let steps=frames,timing=options;
  if(!essential&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    if(timing.iterations===Infinity||!steps.some(f=>f.opacity!==undefined))return null;
    steps=steps.map(f=>({...f.opacity!==undefined?{opacity:f.opacity}:{},...f.offset!=null?{offset:f.offset}:{}}));
    timing={...timing,duration:Math.min(250,Number(timing.duration)||250),delay:0};
  }
  return node.animate(steps,{fill:'both',...timing});
}
export const TIER_OUT:Keyframe[]=[{opacity:0,transform:'translateY(6px) rotate(-3deg)'},{opacity:1,offset:.12},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-18px) rotate(-3deg)'}];
