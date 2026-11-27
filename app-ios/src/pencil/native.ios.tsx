import {Platform} from 'react-native';
import {requireNativeView,requireOptionalNativeModule} from 'expo';
import type {PencilCanvasProps} from './types';
const native=requireOptionalNativeModule<{supported:boolean;prepareAsync:()=>Promise<boolean>}>('NhamPencil');
export const pencilAvailable=!!native?.supported&&Platform.OS==='ios'&&!!Platform.isPad;
const Canvas=pencilAvailable?requireNativeView<PencilCanvasProps>('NhamPencil'):null;
export async function preparePencil(){if(!pencilAvailable||!native)throw new Error('Pencil unavailable');await native.prepareAsync();}
export function PencilCanvas(props:PencilCanvasProps){return Canvas?<Canvas {...props}/>:null;}
