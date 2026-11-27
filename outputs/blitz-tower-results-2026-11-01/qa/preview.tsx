import React from 'react';
import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ResultScreen} from './src/screens/ResultScreen';
import {buildScoreInsight} from './src/engine/soloResult';
import {setTranslationLanguage} from './src/i18n/core';
import {RULESET} from './src/engine/modes';
const noop=()=>{};
function App(){
 const [mode,setMode]=React.useState(new URLSearchParams(location.search).get('mode')??'blitz'),[scene,setScene]=React.useState(new URLSearchParams(location.search).get('case')??'first'),[language,setLanguage]=React.useState(new URLSearchParams(location.search).get('lang')??'vi');
 setTranslationLanguage(language as any);
 const [matrix,setMatrix]=React.useState<any>(null);
 React.useEffect(()=>{
   if(!new URLSearchParams(location.search).has('matrix'))return;
   let alive=true;
   void (async()=>{
     const rows:any[]=[];
     for(const m of ['blitz','zen'])for(const c of ['first','worse','record','up','top','timeout','stale','offline','rejected','empty'])for(const lang of ['vi','en']){
       if(!alive)return;
       setMode(m);setScene(c);setLanguage(lang);setTranslationLanguage(lang as any);
       await new Promise(resolve=>setTimeout(resolve,650));
       if(!alive)return;
       const text=document.querySelector('main')!.textContent??'';
       const position=lang==='vi'?text.includes('người chơi'):text.includes('players');
       const translated=lang==='vi'||!/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
       rows.push({mode:m,scene:c,lang,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,position,translated,pass:position&&translated&&document.documentElement.scrollWidth<=innerWidth});
       setMatrix({status:'running',tested:rows.length,failures:rows.filter(r=>!r.pass)});
     }
     setMatrix({status:'complete',tested:rows.length,passed:rows.filter(r=>r.pass).length,failures:rows.filter(r=>!r.pass),width:innerWidth,scope:'Actual ResultScreen DOM: position always present, no untranslated VI copy in EN, no horizontal overflow. Synthetic fixtures; not end-to-end gameplay.'});
   })();return()=>{alive=false};
 },[]);

 const floor=scene==='top'?12:scene==='record'?5:3;
 const correct=scene==='empty'?0:mode==='zen'?(floor-1)*9+5:scene==='up'?30:19;
 const log=Array.from({length:correct},(_,i)=>({q:'7 × 8',typed:56,correct:true,level:3,skill:'M1',d:1.4,ms:1500,t:(i+1)*1500,score:(i+1)*110}));
 const result={mode,rules:RULESET[mode],seed:42,score:scene==='empty'?0:scene==='record'?5400:2140,correct,wrong:mode==='zen'?3:3,skipped:0,durationMs:60000,penalty:mode==='zen'?0:120,bestCombo:6,maxLevel:3,log,...(mode==='zen'?{zen:{floor,bosses:floor-1,hearts:0,timedOut:scene==='timeout'?3:1}}:{})};
 const record={isNew:scene==='first'||scene==='record',previous:scene==='first'?null:scene==='record'?3200:3920};
 const field={mode,version:RULESET[mode],tier:0,total:100,at:Date.now(),exact:Array.from({length:100},(_,i)=>100+i*100)};
 const solo=buildScoreInsight(result as any,{field:field as any,history:{plays:scene==='first'?0:5,last:{0:3000},stale:{0:scene==='stale'?5:0}},bestTitle:scene==='up'?2:10,record});
 return <><nav><label>Mode <select aria-label="Mode" value={mode} onChange={e=>setMode(e.target.value)}><option>blitz</option><option>zen</option></select></label><label>Case <select aria-label="Case" value={scene} onChange={e=>setScene(e.target.value)}>{['first','worse','record','up','top','timeout','stale','offline','rejected','empty'].map(n=><option key={n}>{n}</option>)}</select></label><label>Language <select aria-label="Language" value={language} onChange={e=>{setTranslationLanguage(e.target.value as any);setLanguage(e.target.value);}}><option>vi</option><option>en</option></select></label><span>QA · synthetic data · actual components</span>{matrix&&<output aria-label="QA matrix">{JSON.stringify(matrix)}</output>}</nav><main key={`${mode}:${scene}:${language}`}><SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:375,height:812},insets:{top:0,right:0,bottom:0,left:0}}}><ResultScreen result={result as any} record={record} solo={solo} saved={{status:scene==='offline'||scene==='empty'?'pending':scene==='rejected'?'rejected':'guest',message:scene==='offline'||scene==='empty'?'Đang chờ đồng bộ. Nhật ký đã giữ trên máy và sẽ tự gửi lại khi liên lạc được với máy chủ.':scene==='rejected'?'Luật chơi đã đổi. Ván này được giữ trên máy; tải lại trang để chơi luật mới.':'Đã giữ ván khách. Đăng ký hoặc đăng nhập để chuyển các ván đã chơi vào tài khoản.'} as any} rating={{nq:84,provisional:true}} onRetry={noop} onMenu={noop} onAccount={noop} onLeaderboard={noop} onReview={noop} onPractice={noop}/></SafeAreaProvider></main><aside id="card"/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
