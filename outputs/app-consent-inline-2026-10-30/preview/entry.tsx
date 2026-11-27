import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NativeHomeScreen} from './src/native/NativeHomeScreen';
import {NativeTabs} from './src/native/NativeChrome';
import {AnalyticsPrivacySettings} from './src/components/AnalyticsPrivacy';
import {chooseLanguage} from './src/i18n/store';
import {analyticsConsentState,analyticsAllowed} from './src/account/analyticsConsent';
const params=new URLSearchParams(location.search);
chooseLanguage(params.get('lang')==='en'?'en':'vi');
const mastery={version:'sprint-mastery-v3',tier:1,completed:false,passes:0,recent:[],best:{},verified:true,attempts:0};
function Preview(){
 const [mode,setMode]=useState<any>('sprint'),[screen,setScreen]=useState('home');
 return <SafeAreaProvider style={{flex:1}}>
 {screen==='home'?<NativeHomeScreen mastery={mastery} mode={mode} starting={false} onSelect={setMode} onPlay={()=>setScreen('play')} onAccount={()=>setScreen('privacy')} onFriends={()=>{}} onPractice={()=>setScreen('practice')}/>:<div className="preview-screen"><button className="back" onClick={()=>setScreen('home')}>‹ {params.get('lang')==='en'?'Home':'Trang chủ'}</button>{screen==='privacy'?<><h2>{params.get('lang')==='en'?'Account':'Tài khoản'}</h2><div className="privacy-settings"><AnalyticsPrivacySettings/></div></>:<><h2>{screen==='play'?'Nước Rút':'Góc luyện tập'}</h2><p>{params.get('lang')==='en'?'Navigation works before a privacy choice. Gameplay is outside this local design preview.':'Điều hướng vẫn hoạt động khi chưa chọn consent. Gameplay nằm ngoài bản xem thiết kế local này.'}</p></>}</div>}
 <NativeTabs active="play" onSelect={()=>setScreen('home')}/>
 </SafeAreaProvider>;
}
(window as any).__consentState=analyticsConsentState;
(window as any).__analyticsEnabled=analyticsAllowed;
// Keep policy review on the local candidate, rather than the unchanged public deployment.
document.addEventListener('click',event=>{const link=(event.target as HTMLElement).closest('[role="link"]');if(link?.textContent?.includes('Chính sách quyền riêng tư')||link?.textContent?.toLowerCase().includes('privacy policy')){event.preventDefault();event.stopImmediatePropagation();location.href=params.get('lang')==='en'?'/privacy.en.html':'/privacy.html';}},true);
createRoot(document.getElementById('root')!).render(<Preview/>);
