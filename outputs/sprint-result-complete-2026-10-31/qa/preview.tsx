import React from 'react';
import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ResultScreen} from './src/screens/ResultScreen';
import {buildSprintInsight} from './src/engine/sprintResult';
import {positionFor} from './src/engine/sprintField';
import {emptyMastery} from './src/engine/sprintMastery';
import {setTranslationLanguage} from './src/i18n/core';
import {drawCard,sublineFor} from './src/share/shareCard';
const noop=()=>{};
function App(){
 const [tier,setTier]=React.useState(2),[scene,setScene]=React.useState('first'),[language,setLanguage]=React.useState('vi');
 const seconds=scene==='fastest'?30:scene==='worse'?90:82.5;
 const result={mode:'sprint',rules:'s7',masteryVersion:'sprint-mastery-v3',sprintTier:tier,seed:42,score:0,correct:20,wrong:9,skipped:0,durationMs:seconds*1000,penalty:18000,bestCombo:5,maxLevel:3,log:Array.from({length:20},(_,i)=>({q:'7 × 8',expected:56,typed:56,correct:true,level:3,skill:'M1',d:8/3,ms:1500+i*90,t:1000+i*2000}))};
 const field={version:'sprint-mastery-v3',tier,total:100,at:Date.now(),exact:Array.from({length:100},(_,i)=>40000+i*500)};
 const record={isNew:scene==='first'||scene==='fastest',previous:scene==='first'?null:70000};
 const sprint=buildSprintInsight(result as any,{position:positionFor(field,tier,seconds*1000),history:{plays:scene==='first'?0:5,last:{[tier]:70000},stale:{}},bestTitle:null,record,hadMastery:false});
 const mastery={...emptyMastery(),tier,best:{[tier]:70000},attempts:5};
 const promoted=scene==='promoted';
 const outcome={tier,passed:promoted,promoted:promoted&&tier<5,completedNow:promoted&&tier===5,state:{...mastery,tier:promoted?Math.min(5,tier+1):tier,completed:promoted&&tier===5}};
 const preview=()=>{const card=drawCard({mode:'sprint',headline:'1:22.50',subline:sublineFor('sprint',tier),title:'Học sinh lớp 6',elite:false,stats:[['Chính xác','100%'],['Combo dài nhất','20'],['Câu đúng / phút','24.0']],dare:'Bạn có nhanh hơn mình không?',site:'localhost · QA'});const host=document.getElementById('card');host.replaceChildren(card);card.style.width='min(100%,350px)';card.style.height='auto';};
 return <><nav><label>Tier <select aria-label="Tier" value={tier} onChange={e=>setTier(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><label>Case <select aria-label="Case" value={scene} onChange={e=>setScene(e.target.value)}>{['first','worse','fastest','promoted'].map(n=><option key={n}>{n}</option>)}</select></label><label>Language <select aria-label="Language" value={language} onChange={e=>{setTranslationLanguage(e.target.value as any);setLanguage(e.target.value);}}><option>vi</option><option>en</option></select></label><button onClick={preview}>Preview share card</button><span>QA · synthetic data · actual components</span></nav><main key={`${tier}:${scene}:${language}`}><SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:375,height:812},insets:{top:0,right:0,bottom:0,left:0}}}><ResultScreen result={result as any} record={record} mastery={mastery} saved={{status:'guest',message:'Đã giữ ván khách.',mastery:outcome} as any} sprint={sprint} onRetry={noop} onMenu={noop} onAccount={noop} onLeaderboard={noop} onReview={noop} onPractice={noop}/></SafeAreaProvider></main><aside id="card"/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
