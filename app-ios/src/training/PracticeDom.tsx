'use dom';
import {useLibraryDomTelemetry} from './library/useLibraryDomTelemetry';
import {useDOMImperativeHandle} from 'expo/dom';
import {practiceAndroidBack} from './androidBack';
import React,{useEffect,useLayoutEffect} from 'react';
import {LibraryApp} from './library/App.jsx';
import {ServerLibrary} from './library/backend.jsx';
import raw from './library/learning-library.json';
import {applyAssessmentPolicy} from './library/assessment-policy.js';
import {configurePracticeRuntime} from './domRuntime';
import type {DomRuntime} from './domRuntime';
import './library/scoped.css';
import './native.css';
import {PracticeLocale} from './localized/jsx-runtime';
import {applyKeyboardLayout,type KeyboardLayout} from '../keyboardLayoutStore';
const data=applyAssessmentPolicy(raw);
export default function PracticeDom(props:{ref?:React.Ref<{back:()=>void}>;analyticsVisitor?:string;measureSource?:'menu'|'result'|'internal';measureVisit?:string;sourcePlay?:string;bottomInset?:number;owner:string|null;active:boolean;sound:boolean;language:'vi'|'en';keyboardLayout?:KeyboardLayout;
  onRequest:DomRuntime['request'];onCancel:DomRuntime['cancel'];onEffect:DomRuntime['effect'];onExit:()=>Promise<void>;onPlay:(mode:string)=>Promise<void>;returnMode:'sprint'|'blitz'|'zen';
  dom?:import('expo/dom').DOMProps;
}){
  useDOMImperativeHandle(props.ref??null,()=>({back:()=>practiceAndroidBack(()=>void props.onExit())}),[props.onExit]);
  configurePracticeRuntime({request:props.onRequest,cancel:props.onCancel,effect:props.onEffect,active:props.active,sound:props.sound});
  const {root:measureRoot,meter}=useLibraryDomTelemetry(props.owner,props.measureSource,props.measureVisit,props.sourcePlay,props.analyticsVisitor);
  useLayoutEffect(()=>{document.dispatchEvent(new Event('visibilitychange'));},[props.active]);
  useEffect(()=>{document.documentElement.lang=props.language;},[props.language]);
  // WebView không đọc được setting bàn phím app đã lưu; áp giá trị app truyền vào trước lần vẽ đầu.
  useLayoutEffect(()=>{if(props.keyboardLayout)applyKeyboardLayout(props.keyboardLayout);},[props.keyboardLayout]);
  // Đặt ngay khi render để thước đo màn chơi đọc được trước lần vẽ đầu; đổi inset (xoay máy) báo resize.
  if(typeof document!=='undefined'){const next=`${Math.max(0,props.bottomInset??0)}px`,root=document.documentElement.style;if(root.getPropertyValue('--app-bottom')!==next){root.setProperty('--app-bottom',next);if(typeof window!=='undefined')queueMicrotask(()=>window.dispatchEvent(new Event('resize')));}}
  return <PracticeLocale.Provider value={props.language}><div ref={measureRoot}><ServerLibrary meter={meter} owner={props.owner} onExit={()=>void props.onExit()} onPlay={()=>void props.onPlay(props.returnMode)} returnMode={props.returnMode}><LibraryApp data={data}/></ServerLibrary></div></PracticeLocale.Provider>;
}
