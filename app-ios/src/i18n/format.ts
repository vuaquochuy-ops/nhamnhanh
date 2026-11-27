import {formatTime,type ModeId} from '../engine/modes';
import {localeTag} from './core';
// Chỉ định dạng để hiển thị; giá trị dùng chấm điểm và lưu ván vẫn là số gốc.
export function formatRecord(mode:ModeId,value:number){return mode==='sprint'?formatTime(value):value.toLocaleString(localeTag());}
