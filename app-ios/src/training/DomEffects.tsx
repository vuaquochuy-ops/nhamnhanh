import {useEffect} from 'react';
import {practiceEffect} from './domRuntime';
// The existing game overlays/audio stay native, outside the embedded document.
export function Countdown({value}:{value:number}){
  useEffect(()=>{practiceEffect({kind:'countdown',value});return()=>practiceEffect({kind:'countdown',value:0});},[value]);
  return null;
}
export function RecordSlam({trigger}:{trigger:number}){
  useEffect(()=>{if(trigger)practiceEffect({kind:'stamp',trigger});},[trigger]);
  return null;
}
