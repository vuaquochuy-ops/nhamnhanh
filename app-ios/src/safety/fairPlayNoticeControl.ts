let current:(()=>void)|undefined;
export function openFairPlayNotice(){current?.();}
export function registerFairPlayNotice(open:()=>void){current=open;return()=>{if(current===open)current=undefined;};}
