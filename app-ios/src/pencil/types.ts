import type {StyleProp, ViewStyle} from 'react-native';
export interface InkEvent {version:number;revision:number;clearVersion:number;status:string}
export interface RecognitionEvent extends InkEvent {text:string;latencyMs?:number}
export interface PencilCanvasProps {
  canvasLabel?:string;questionVersion:number;clearVersion:number;enabled:boolean;inkColor:string;settleMs:number;completionDigitCount:number;
  style?:StyleProp<ViewStyle>;
  onInk:(event:{nativeEvent:InkEvent})=>void;
  onRecognition:(event:{nativeEvent:RecognitionEvent})=>void;
}
