// Older behavior suites exercise the explicitly opted-in cohort. Real consent/denial/races use analyticsconsenttest.cjs.
module.exports={name:'opted-in-test-user',setup(b){
 b.onResolve({filter:/\/(analyticsConsent|useAnalyticsConsent)$|^\.\/analyticsConsent$/},a=>({path:a.path,namespace:'consent-test'}));
 b.onLoad({filter:/.*/,namespace:'consent-test'},()=>({loader:'js',contents:`const state=()=>globalThis.__ctx?.consent??{ready:true,choice:'allowed',saving:false,error:false};export const analyticsConsentState=state,useAnalyticsConsent=state,analyticsAllowed=()=>state().choice==='allowed',analyticsRevision=()=>0,analyticsConsentReady=Promise.resolve(),subscribeAnalyticsConsent=()=>()=>{},chooseAnalytics=async()=>{},withAnalyticsConsent=send=>analyticsAllowed()?send():Promise.reject(Error('Analytics not allowed'));`}));
}};
