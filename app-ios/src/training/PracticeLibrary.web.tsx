// @ts-nocheck
// Web-only practice module inside the existing Expo application. Native retains OperationPracticeScreen.
import React from 'react';
import {PracticeLocale} from './localized/jsx-runtime';
import {useLanguage} from '../i18n/store';
// Nạp setting 789/123 đã lưu vào store chung mà bàn phím Luyện tập đọc.
import '../keyboardLayout';
import {LibraryApp} from './library/App.jsx';
import {ServerLibrary} from './library/backend.jsx';
import {useLibraryTelemetry} from './library/useLibraryTelemetry';
import raw from './library/learning-library.json';
import {applyAssessmentPolicy} from './library/assessment-policy.js';
import './library/scoped.css';
const data=applyAssessmentPolicy(raw);
export function PracticeLibrary(props){
 const {language}=useLanguage();
 const {root,meter}=useLibraryTelemetry(props.owner,props.measureSource,props.measureVisit,props.sourcePlay);
 return <div ref={root} style={{display:'contents'}}><PracticeLocale.Provider value={language}><ServerLibrary meter={meter} owner={props.owner} onExit={()=>{history.replaceState(null,'',location.pathname+location.search);props.onBack()}}><LibraryApp data={data}/></ServerLibrary></PracticeLocale.Provider></div>;
}
