import React from 'react';
import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {DesktopShell,useIsDesktop} from './src/components/layout';
import {ResultScreen} from './src/screens/ResultScreen';
import {titleFor} from './src/engine/rank';

const fixtures=[
 {label:'Ván đầu · lớp 6',seconds:82.5,wrong:9,headline:'Hệ Never Give Up.',punchline:'Nhanh thì chưa. Lì thì có.',nextTaunt:'Quen lớp quá không nỡ đi à?'},
 {label:'Lên lớp · lớp 7',seconds:76.8,wrong:9,headline:'Ơ, tưởng chỉ được thế thôi.',punchline:'',nextTaunt:'Lớp 8 còn chỗ. Qua luôn không?'},
 {label:'Ván kém hơn · lớp 5',seconds:90.4,wrong:10,headline:'Ủa, tiến bộ ngược à?',punchline:'',nextTaunt:'Làm ván nữa. Coi như chưa ai thấy.'},
 {label:'Khá · lớp 12',seconds:70,wrong:0,headline:'Có tiến bộ. Bớt quê rồi.',punchline:'',nextTaunt:'Thủ khoa ở ngay trên. Dám không?'},
 {label:'Thủ khoa',seconds:50.8,wrong:2,headline:'Được. Cho gáy một ván.',punchline:'',nextTaunt:'Thần đồng đang nghe bạn gáy đấy.'},
 {label:'Thần đồng',seconds:45,wrong:0,headline:'Khịa không nổi. Cay thật.',punchline:'',nextTaunt:'Giỏi thế ai chơi lại?'},
 {label:'Máy tính người',seconds:30,wrong:0,headline:'Bạn nhập đáp án hay xuất dữ liệu?',punchline:'',nextTaunt:''},
];
// One fictional best score per fictional player, used only for mock comparison.
const peers=[
 ...Array.from({length:150},(_,i)=>5+i*.055),
 ...Array.from({length:110},(_,i)=>13.9+i*.0087),
 ...Array.from({length:550},(_,i)=>15.2+i*.0375),
 ...Array.from({length:130},(_,i)=>36+i*.09),
 ...Array.from({length:50},(_,i)=>48+i*.33),
 ...Array.from({length:10},(_,i)=>65+i*2.5),
];
let published='';
function read(value){const s=value?.privateContent;return s?.version===4?{tone:['compact','full'].includes(s.tone)?s.tone:'compact',scene:Math.max(0,Math.min(fixtures.length-1,Number(s.scene)||0))}:{tone:'compact',scene:0};}
function App(){
 const [state,setState]=React.useState(()=>read(window.openai?.widgetState));
 const [note,setNote]=React.useState('');
 const desktop=useIsDesktop();
 React.useEffect(()=>{const f=e=>{const v=e.detail?.globals?.widgetState;if(v&&JSON.stringify(v.privateContent)!==published)setState(read(v));};window.addEventListener('openai:set_globals',f);return()=>window.removeEventListener('openai:set_globals',f);},[]);
 function change(patch){setState(old=>{const next={...old,...patch};const privateContent={version:4,...next};published=JSON.stringify(privateContent);window.openai?.setWidgetState?.({modelContent:{prototype:'Web result · simplified hierarchy and detail disclosure',tone:next.tone,fixture:fixtures[next.scene].label,simulated:true},privateContent})?.catch(()=>{});return next;});setNote('');}
 const fixture=fixtures[state.scene];
 const result={mode:'sprint',rules:'s7',masteryVersion:'sprint-mastery-v3',sprintTier:1,seed:12345+state.scene,score:0,correct:20,wrong:fixture.wrong,skipped:0,durationMs:fixture.seconds*1000,penalty:fixture.wrong*2000,bestCombo:5,maxLevel:3,log:[...Array.from({length:20},(_,i)=>({q:'7 × 8',expected:56,typed:56,correct:true,level:3,skill:'fixture',d:8/3,ms:(fixture.seconds*1000-fixture.wrong*2000)/(20+fixture.wrong)})),...Array.from({length:fixture.wrong},()=>({q:'6 × 7',expected:42,typed:41,correct:false,level:3,ms:(fixture.seconds*1000-fixture.wrong*2000)/(20+fixture.wrong)}))]};
 const tr=titleFor(result as any)!;
 const ahead=100*peers.filter(score=>score>tr.rating).length/peers.length;
 const comparison={...fixture,ahead,secondsToNext:tr.next?fixture.seconds*(1-tr.rating/tr.next.min):null};
 const passed=fixture.seconds<=45;
 const mastery={version:'sprint-mastery-v3',tier:1,completed:false,passes:passed?1:0,recent:[passed],best:{1:Math.min(state.scene===2?76.8:82.5,fixture.seconds)*1000},verified:true,attempts:state.scene+1};
 const saved={status:'guest',id:'fixture',message:'Đã giữ ván khách trên máy này.',mastery:{tier:1,passed,promoted:false,completedNow:false,state:mastery}};
 const inform=()=>setNote('Bản xem màn kết quả; các trang khác chưa mở trong prototype này.');
 return <>
  <div className="nn-tools">
   <label htmlFor="nn-tone">Bố cục <select id="nn-tone" value={state.tone} onChange={e=>change({tone:e.target.value})}><option value="compact">Bản gọn</option><option value="full">Bản trước</option></select></label>
   <label htmlFor="nn-scene">Ván mẫu <select id="nn-scene" value={state.scene} onChange={e=>change({scene:Number(e.target.value)})}>{fixtures.map((f,i)=><option key={f.label} value={i}>{f.label}</option>)}</select></label>
   <span className="nn-fixture">Dữ liệu xếp hạng minh họa · Chơi lại đổi ván mẫu</span>
  </div>
  <div className="nn-viewport"><SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:1024,height:680},insets:{top:0,right:0,bottom:0,left:0}}}><DesktopShell enabled={desktop} active="solo" onNavigate={inform}>
   <ResultScreen key={state.scene} result={result as any} record={{isNew:state.scene!==2,previous:state.scene===0?null:state.scene===2?76800:82500}} mastery={mastery as any} saved={saved as any} rating={{nq:86,n:29,top:null,delta:null,source:'local',provisional:true} as any} prototypeComparison={comparison} prototypeCompact={state.tone==='compact'} onAccount={inform} onLeaderboard={inform} onRetry={()=>change({scene:(state.scene+1)%fixtures.length})} onMenu={inform}/>
  </DesktopShell></SafeAreaProvider></div>
  <div className="nn-note" role="status" aria-live="polite">{note}</div>
 </>;
}
createRoot(document.getElementById('nn-simple-root')!).render(<App/>);
