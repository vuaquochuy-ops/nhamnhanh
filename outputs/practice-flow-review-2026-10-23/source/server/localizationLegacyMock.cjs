// Các test engine/UI cũ giữ host giả hiện có; test:i18n chạy biên dịch thật riêng.
module.exports={name:'localization-legacy-host',setup(b){
 b.onResolve({filter:/\/i18n\/ui$/},()=>({path:'copy-ui',namespace:'copy-test'}));
 b.onResolve({filter:/\/i18n\/store$/},()=>({path:'copy-store',namespace:'copy-test'}));
 b.onLoad({filter:/.*/,namespace:'copy-test'},a=>({loader:'js',contents:a.path==='copy-ui'?`import * as host from 'react-native';const RN=Object.assign({},host);export const Text=RN.Text,View=RN.View,Pressable=RN.Pressable,TextInput=RN.TextInput,AnimatedText=RN.Animated?.Text??'AnimatedText',SvgText='SvgText';`:`export const useLanguage=()=>({language:'vi',choice:'vi',owner:null,revision:0,pending:false}),languageState=useLanguage,bindAccountLanguage=()=>{},confirmAccountLanguage=()=>{},forgetAccountLanguage=async()=>{},chooseLanguage=()=>{},LanguageLifecycle=()=>null;`}));
}};
