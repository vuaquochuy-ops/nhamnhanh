import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {LeaderboardScreen} from './src/screens/LeaderboardScreen';
import {cacheSprintBoard} from './src/account/sprintLeaderboard';
import {setTranslationLanguage} from './src/i18n/core';
import {emptyMastery} from './src/engine/sprintMastery';
const w=window as any;const datasets=w.qaData;
function App(){const [who,setWho]=useState('qa-3-58'),[language,setLanguage]=useState<'vi'|'en'>('vi'),[epoch,setEpoch]=useState(0),[status,setStatus]=useState('');
 const tier=who==='guest'?1:Number(who.split('-')[1]),board=datasets[who][tier];
 w.fixtureAccount={user:who==='guest'?null:{id:who,name:'Bạn kiểm thử',username:who},records:[],queuedRuns:[],sessionState:'ready',receiptFor:()=>undefined,guestRuns:2};w.fixtureData=datasets[who];
 setTranslationLanguage(language);for(const b of Object.values(datasets[who]))cacheSprintBoard(w.fixtureAccount.user?.id??null,b as any);
 const render=(id:string,lang:'vi'|'en')=>{setWho(id);setLanguage(lang);setEpoch(e=>e+1);};
 const delay=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 async function matrix(){const results=[];for(const lang of ['vi','en'] as const)for(const id of Object.keys(datasets)){render(id,lang);await delay();for(const t of ['all',1,2,3,4,5]){const labels=lang==='en'?(t==='all'?'Overall':`Tier ${t}`):(t==='all'?'Tổng':`Bậc ${t}`);const button=[...document.querySelectorAll('[role=tab]')].find(e=>e.getAttribute('aria-label')===labels) as HTMLElement;button?.click();await delay();const body=document.querySelector('main')!,text=body.textContent??'';const rects=[...body.querySelectorAll('[role=tab]')].slice(-6).map(e=>e.getBoundingClientRect());const pass=!!button&&rects.every(r=>r.top===rects[0].top)&&document.documentElement.scrollWidth<=innerWidth&&(!text.includes('♛'))&&(id==='guest'||text.includes(lang==='en'?'RANKED IN TIER':'ĐANG XẾP HẠNG Ở BẬC'));results.push({id,lang,t,pass});}}
 w.matrix=results;setStatus(`${results.filter(r=>r.pass).length}/${results.length} PASS · width ${innerWidth}`);render('qa-3-58','vi');}
 return <><nav><label>QA synthetic <select aria-label="QA viewer" value={who} onChange={e=>render(e.target.value,language)}>{Object.keys(datasets).map(k=><option key={k}>{k}</option>)}</select></label><button onClick={()=>render(who,language==='vi'?'en':'vi')}>VI / EN</button><button onClick={matrix}>Run matrix</button><output>{status}</output></nav><main><SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:innerWidth,height:innerHeight},insets:{top:0,bottom:0,left:0,right:0}}}><LeaderboardScreen key={who+language+epoch} initialMode="sprint" mastery={{...emptyMastery(),tier,best:who==='guest'?{}:{[tier]:board.me.value}}} onBack={()=>{}} onAccount={()=>{}} onPlay={()=>{}} onCelebrated={()=>{}}/></SafeAreaProvider></main></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
