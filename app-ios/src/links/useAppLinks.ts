import {useEffect,useRef,useState} from 'react';
import {Linking,Platform} from 'react-native';
import {api} from '../account/api';
import {distributionWebUrl,parseAppLink,resolvedDistribution,webFallbackUrl,type AppLink} from './appLinks';

/** Mở trang web của link mà bản app này chưa hiểu, thay vì để người chơi đứng ở Home. */
function openOnWeb(value:string|null){
 const href=value?webFallbackUrl(value):null;
 if(href)void Linking.openURL(href).catch(()=>{});
}

/** Initial-URL/event races, repeated taps and slow resolvers cannot overwrite newer links. */
export function useAppLinks(){
 const [incoming,setIncoming]=useState<Exclude<AppLink,{distribution:string}>|null>(null),[failed,setFailed]=useState(false);
 const retry=useRef<(()=>void)|null>(null);
 useEffect(()=>{
  if(Platform.OS==='web')return;
  let alive=true,revision=0,last='',lastAt=0,eventSeen=false;
  const open=async(value:string|null)=>{
   if(!value||!alive)return;
   const now=Date.now();if(value===last&&now-lastAt<1500)return;
   last=value;lastAt=now;
   const parsed=parseAppLink(value);if(!parsed){openOnWeb(value);return;}
   const epoch=++revision;setFailed(false);setIncoming(null);
   retry.current=()=>void openRetry();
   const openRetry=()=>{last='';return open(value);};
   let search:string|null=null;
   try{
    if('distribution' in parsed)search=(await api<{search:string}>('link-entry/'+parsed.distribution,undefined,{timeoutMs:8000})).search;
   }catch{if(alive&&epoch===revision)setFailed(true);return;}
   if(!alive||epoch!==revision)return;
   const resolved='distribution' in parsed?resolvedDistribution(search??'',parsed.domain):parsed;
   retry.current=null;
   // Link /r/ đã ghi lượt đến nhưng dẫn tới màn bản app này chưa có: mở đúng địa chỉ web đó.
   if(!resolved||'distribution' in resolved){openOnWeb('distribution' in parsed?distributionWebUrl(search??'',parsed.domain):value);return;}
   setIncoming(resolved);
  };
  const sub=Linking.addEventListener('url',e=>{eventSeen=true;void open(e.url);});
  void Linking.getInitialURL().then(url=>{if(!eventSeen)void open(url);}).catch(()=>{});
  return()=>{alive=false;++revision;retry.current=null;sub.remove();};
 },[]);
 return {incoming,failed,retry:()=>retry.current?.(),dismiss:()=>{setIncoming(null);setFailed(false);retry.current=null;}};
}
