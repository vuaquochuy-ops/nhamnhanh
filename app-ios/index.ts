import { registerRootComponent } from 'expo';

import App from './App';

// Keep the compile-time guard around the requires so Metro excludes fixtures from Release.
let RootComponent=App;
if(__DEV__&&typeof window!=='undefined'&&window.location?.search){
 const params=new URLSearchParams(window.location.search);
 if(params.has('resultFixture'))RootComponent=require('./dev/ResultFixtures').ResultFixtures;
 else if(params.has('homeFixture'))RootComponent=require('./dev/HomeFixtures').HomeFixtures;
}
registerRootComponent(RootComponent);
