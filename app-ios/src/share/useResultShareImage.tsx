import {useEffect,useRef,useState} from 'react';
import {Platform,View} from 'react-native';
import type Svg from 'react-native-svg';
import {SoloResultCard} from './SoloResultCard';
import type {CardData} from './shareCard';
type Job={card:CardData;resolve:(base64:string)=>void;reject:(error:Error)=>void};
/** Mount the vector only on demand; stale exports never share another run's result. */
export function useResultShareImage(){
 const [job,setJob]=useState<Job|null>(null),svg=useRef<Svg>(null),pending=useRef<Job|null>(null),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;pending.current?.reject(Error('Share closed'));pending.current=null;};},[]);
 useEffect(()=>{
  if(!job)return;
  let current=true;
  const finish=(data?:string)=>{
   if(!current||pending.current!==job)return;
   current=false;pending.current=null;clearTimeout(timeout);
   if(data)job.resolve(data);else job.reject(Error('Image unavailable'));
   if(alive.current)setJob(null);
  };
  const timeout=setTimeout(()=>finish(),5000);
  const exportTimer=setTimeout(()=>{try{if(svg.current?.toDataURL)svg.current.toDataURL(data=>finish(data));else finish();}catch{finish();}},80);
  return()=>{current=false;clearTimeout(timeout);clearTimeout(exportTimer);};
 },[job]);
 const exportImage=(card:CardData)=>new Promise<string>((resolve,reject)=>{
  if(!alive.current||pending.current){reject(Error('Share busy'));return;}
  const next={card,resolve,reject};pending.current=next;setJob(next);
 });
 const element=job?<View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{position:'absolute',left:-20000,top:0,width:1080,height:1350,opacity:0}}><SoloResultCard ref={svg} card={job.card}/></View>:null;
 return {exportImage:Platform.OS==='web'?undefined:exportImage,element};
}
