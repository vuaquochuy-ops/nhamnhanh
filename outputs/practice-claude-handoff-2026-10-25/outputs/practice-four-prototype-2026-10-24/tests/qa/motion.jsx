// Dev-only browser fixture for motion QA: it never loads or writes the user's course state or notes.
// ?course=M3&phase=learn|practice|exam&index=0&step=1
import React from'react';import{createRoot}from'react-dom/client';
import{CoursePlayer}from'/src/library/App.jsx';import * as E from'/src/library/engine.js';
import'/src/styles.css';import'/src/threepart/styles.css';import'/src/threepart/pilots/styles.css';import'/src/library/styles.css';import'/src/library/visual-models.css';
const params=new URLSearchParams(location.search),id=params.get('course')||'M3',phase=params.get('phase')||'learn',index=Number(params.get('index'))||0;
fetch('/learning-library.json').then(r=>r.json()).then(data=>{
 let seed=E.initial(id);
 if(params.get('view')!=='prep'){
  seed=phase==='practice'&&index>0?E.reduce(data,seed,{type:'JUMP',index}):E.reduce(data,seed,{type:'START',phase});
  if(phase==='exam'&&params.get('begin'))seed=E.reduce(data,seed,{type:'BEGIN'});
  const step=Math.min(12,Math.max(0,Number(params.get('step'))||0));
  for(let i=0;i<step&&!seed.solved&&seed.view==='run'&&phase!=='exam';i++)seed=E.reduce(data,seed,{type:'SUBMIT',answer:E.task(data,seed).value});
 }
 window.__qa={data,E};
 createRoot(document.getElementById('root')).render(<CoursePlayer data={data} id={id} startingState={seed} persist={false} onBack={()=>{}} notes={{}} setNotes={()=>{}}/>);
});
