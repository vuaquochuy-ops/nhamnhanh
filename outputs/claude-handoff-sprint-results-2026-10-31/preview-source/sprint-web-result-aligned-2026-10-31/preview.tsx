import React from 'react';
import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {DesktopShell,useIsDesktop} from './src/components/layout';
import {ResultScreen} from './src/screens/ResultScreen';
import {titleFor} from './src/engine/rank';

const fixtures=[{label:'Ván đầu · lớp 6',seconds:82.5,wrong:9},{label:'Tiến bộ · lớp 7',seconds:76.8,wrong:9},{label:'Kém hơn · lớp 5',seconds:90.4,wrong:10},{label:'Thủ khoa',seconds:50.8,wrong:2}];
const peers=[...Array.from({length:15},(_,i)=>5+i*.55),...Array.from({length:11},(_,i)=>13.9+i*.09),...Array.from({length:67},(_,i)=>15.2+i*.29),...Array.from({length:7},(_,i)=>37.8+i*1.8)];
let published='';
function read(value){const s=value?.privateContent;return s?.version===1?{aligned:s.aligned!==false,scene:Math.max(0,Math.min(3,Number(s.scene)||0))}:{aligned:true,scene:0};}
function App(){
 const [state,setState]=React.useState(()=>read(window.openai?.widgetState));
 const [note,setNote]=React.useState('');
 const desktop=useIsDesktop();
 React.useEffect(()=>{const f=e=>{const v=e.detail?.globals?.widgetState;if(v&&JSON.stringify(v.privateContent)!==published)setState(read(v));};window.addEventListener('openai:set_globals',f);return()=>window.removeEventListener('openai:set_globals',f);},[]);
 function change(patch){setState(old=>{const next={...old,...patch};const privateContent={version:1,...next};published=JSON.stringify(privateContent);window.openai?.setWidgetState?.({modelContent:{prototype:'Existing web result screen with comparison copy',variant:next.aligned?'Bổ sung so sánh':'Hiện tại',fixture:fixtures[next.scene].label},privateContent})?.catch(()=>{});return next;});setNote('');}
 const fixture=fixtures[state.scene];
 const result={mode:'sprint',rules:'s7',masteryVersion:'sprint-mastery-v3',sprintTier:1,seed:12345+state.scene,score:0,correct:20,wrong:fixture.wrong,skipped:0,durationMs:fixture.seconds*1000,penalty:fixture.wrong*2000,bestCombo:5,maxLevel:3,log:[...Array.from({length:20},(_,i)=>({q:'7 × 8',expected:56,typed:56,correct:true,level:3,skill:'fixture',d:8/3,ms:1500+i*90})),...Array.from({length:fixture.wrong},()=>({q:'6 × 7',expected:42,typed:41,correct:false,level:3,ms:1500}))]};
 const tr=titleFor(result as any)!;
 const percentile=peers.filter(x=>x<tr.rating).length;
 const comparison={percentile,secondsToNext:tr.next?fixture.seconds*(1-tr.rating/tr.next.min):null};
 const mastery={version:'sprint-mastery-v3',tier:1,completed:false,passes:0,recent:[false],best:{1:Math.min(state.scene===2?76.8:82.5,fixture.seconds)*1000},verified:true,attempts:state.scene+1};
 const saved={status:'guest',id:'fixture',message:'Đã giữ ván khách trên máy này.',mastery:{tier:1,passed:false,promoted:false,completedNow:false,state:mastery}};
 const inform=()=>setNote('Bản xem màn kết quả; các trang khác chưa mở trong prototype này.');
 return <><div className="nn-tools"><div className="nn-compare" role="group" aria-label="So sánh trước và sau"><button type="button" aria-pressed={!state.aligned} onClick={()=>change({aligned:false})}>Hiện tại</button><button type="button" aria-pressed={state.aligned} onClick={()=>change({aligned:true})}>Bổ sung so sánh</button></div><label>Ván mẫu <select value={state.scene} onChange={e=>change({scene:Number(e.target.value)})}>{fixtures.map((f,i)=><option key={f.label} value={i}>{f.label}</option>)}</select></label><span className="nn-fixture">Dữ liệu minh họa · Chơi lại đổi ván mẫu</span></div><div className="nn-viewport"><SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:1024,height:940},insets:{top:0,right:0,bottom:0,left:0}}}><DesktopShell enabled={desktop} active="solo" onNavigate={inform}><ResultScreen key={state.scene} result={result as any} record={{isNew:state.scene===0||state.scene===1||state.scene===3,previous:state.scene===0?null:state.scene===2?76800:82500}} mastery={mastery as any} saved={saved as any} rating={{nq:86,n:29,top:null,delta:null,source:'local',provisional:true} as any} prototypeComparison={state.aligned?comparison:undefined} onAccount={inform} onLeaderboard={inform} onRetry={()=>change({scene:(state.scene+1)%fixtures.length})} onMenu={inform}/></DesktopShell></SafeAreaProvider></div><div className="nn-note" role="status" aria-live="polite">{note}</div></>;
}
createRoot(document.getElementById('nn-aligned-root')!).render(<App/>);
