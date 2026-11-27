import {t} from '../i18n/core';
export type VictoryImage={uri:string;blob:Blob};
export async function prepareVictoryImage(root:any,_svg:any):Promise<VictoryImage>{
 const svg=(root as HTMLElement)?.querySelector('svg');if(!svg)throw Error('Ảnh chưa sẵn sàng.');
 // React Native Web có thể đặt font trong CSS class; ảnh SVG độc lập cần giá trị thực.
 const clone=svg.cloneNode(true) as SVGElement,original=svg.querySelectorAll('text,tspan');
 clone.querySelectorAll('text,tspan').forEach((node,index)=>{const style=getComputedStyle(original[index]);for(const property of ['font-family','font-size','font-weight','font-style','letter-spacing','text-anchor','paint-order'])node.setAttribute(property,style.getPropertyValue(property));});
 const source=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'}),sourceUrl=URL.createObjectURL(source);
 try{
  const image=new Image();image.src=sourceUrl;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=Number(svg.getAttribute('width'));canvas.height=Number(svg.getAttribute('height'));
  const context=canvas.getContext('2d');if(!context)throw Error('Trình duyệt chưa hỗ trợ tạo ảnh.');context.drawImage(image,0,0);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Chưa tạo được ảnh.')),'image/png'));
  return {uri:URL.createObjectURL(blob),blob};
 }finally{URL.revokeObjectURL(sourceUrl);}
}
export function releaseVictoryImage(image:VictoryImage){URL.revokeObjectURL(image.uri);}
export async function shareVictoryImage(image:VictoryImage,text:string):Promise<'success'|'cancel'|'download'|'opened'>{
 const file=new File([image.blob],'nham-nhanh-vinh-danh.png',{type:'image/png'});
 if(navigator.share&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file],title:t('Ngai vàng Nhẩm Nhanh'),text:t(text)});return 'success';}
  catch(e){if((e as Error).name==='AbortError')return 'cancel';throw e;}
 }
 const link=document.createElement('a');link.href=image.uri;link.download=file.name;document.body.appendChild(link);link.click();link.remove();return 'download';
}
