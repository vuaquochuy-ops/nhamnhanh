import {Platform} from 'react-native';
import {isSoundOn,webAudio,play} from '../audio/sounds';
import {haptic} from '../audio/haptics';
import {soundPreference} from '../audio/preferences';
let voices:AudioScheduledSourceNode[]=[];
export function stopHocHanhAudio(){for(const v of voices){try{v.stop();}catch{}}voices=[];}
soundPreference.subscribe(()=>{if(!isSoundOn())stopHocHanhAudio();});
/** Temporary soft pencil sound from the approved prototype; one replaceable module. */
export function pencilSound(seconds=.9){
 if(!isSoundOn())return;
 // App: expo-audio không có Web Audio, phát file WAV dựng cùng chuỗi lọc.
 if(Platform.OS!=='web'){play('pencil');return;}
 const context=webAudio()?.ctx;if(!context||context.state!=='running')return;
 const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*(seconds+.25)),context.sampleRate),data=buffer.getChannelData(0);let b0=0,b1=0,b2=0;
 for(let i=0;i<data.length;i++){const w=Math.random()*2-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;data[i]=(b0+b1+b2+w*.1848)*.18;}
 const source=context.createBufferSource();source.buffer=buffer;const hp=context.createBiquadFilter(),bp=context.createBiquadFilter(),lp=context.createBiquadFilter(),gain=context.createGain(),t=context.currentTime;
 hp.type='highpass';hp.frequency.value=380;bp.type='bandpass';bp.frequency.value=1250;bp.Q.value=.55;lp.type='lowpass';lp.frequency.value=2600;
 gain.gain.setValueAtTime(0,t);gain.gain.setTargetAtTime(.1,t,.03);gain.gain.setTargetAtTime(0,t+seconds,.05);source.connect(hp).connect(bp).connect(lp).connect(gain).connect(context.destination);source.start();source.stop(t+seconds+.25);voices.push(source);source.onended=()=>{voices=voices.filter(v=>v!==source);};
}
export const hocHanhSound=(kind:'stamp'|'unlock'|'pass'|'level'|'fail')=>{play(kind==='stamp'?'stamp':kind==='unlock'?'tick':kind==='pass'?'win':kind==='level'?'levelup':'lose');if(kind!=='unlock')return;if(Platform.OS!=='web')haptic('light');else if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')navigator.vibrate(10);};
