// Dev-only browser fixture: it never loads or writes the user's course state or notes.
import React from'react';import{createRoot}from'react-dom/client';
import{CoursePlayer}from'/src/library/App.jsx';import * as E from'/src/library/engine.js';
import'/src/styles.css';import'/src/threepart/styles.css';import'/src/threepart/pilots/styles.css';import'/src/library/styles.css';import'/src/library/visual-models.css';
const params=new URLSearchParams(location.search),id=params.get('course')||'D7';
fetch('/learning-library.json').then(r=>r.json()).then(data=>{let seed=params.get('view')==='prep'?E.initial(id):E.reduce(data,E.initial(id),{type:'START',phase:'practice'});const step=Math.min(12,Math.max(0,Number(params.get('step'))||0));for(let i=0;i<step&&!seed.solved&&seed.view==='run';i++)seed=E.reduce(data,seed,{type:'SUBMIT',answer:E.task(data,seed).value});createRoot(document.getElementById('root')).render(<CoursePlayer data={data} id={id} startingState={seed} persist={false} onBack={()=>{}} notes={{}} setNotes={()=>{}}/>)});
