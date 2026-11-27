import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {VERSUS_EXPERIMENT,type VersusArm} from '../src/engine/versusCombat';
import {resolveVersusOwner} from './versusHistory';
/** Chỉ tên đăng nhập trong DB của danh tính đã xác minh, không tin tên hiển thị/hello. */
export function isVersusPreviewOwner(db:DatabaseSync,owner:string|null){
 if(!owner)return false;
 const resolved=resolveVersusOwner(db,owner);
 return resolved.startsWith('u:')&&db.prepare('SELECT 1 FROM users WHERE id=? AND username=? COLLATE NOCASE').get(resolved.slice(2),'huydepzai')!==undefined;
}
/** Đơn vị ngẫu nhiên là cặp danh tính, không phải từng trận; khách đăng nhập theo alias hiện hành. */
export function assignVersus(owners:(string|null)[],capabilities:string[],preview=false,version=VERSUS_EXPERIMENT):{rules:string;arm:VersusArm}{
 if(capabilities.some(r=>r!=='vs7'))return {rules:'vs6',arm:'legacy'};
 if(preview)return {rules:'vs7',arm:'preview'};
 if(owners.some(o=>!o))return {rules:'vs7',arm:'unassigned'};
 const pair=[...owners as string[]].sort().join('\0');
 const control=createHash('sha256').update(version+'\0'+pair).digest()[0]<128;
 return {rules:control?'vs6':'vs7',arm:control?'control':'combat'};
}
export function initVersusExperiment(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS versus_observations(id TEXT PRIMARY KEY,started INTEGER NOT NULL,created INTEGER NOT NULL,rules TEXT NOT NULL,arm TEXT NOT NULL,experiment TEXT NOT NULL,cause TEXT NOT NULL,duration INTEGER NOT NULL,players TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS versus_observations_created ON versus_observations(created);`);
}
export interface VersusObservation {id:string;started:number;rules:string;arm:VersusArm;cause:string;duration:number;players:unknown[];}
export function recordVersusObservation(db:DatabaseSync,o:VersusObservation){
 db.prepare('INSERT OR IGNORE INTO versus_observations VALUES(?,?,?,?,?,?,?,?,?)').run(o.id,o.started,Date.now(),o.rules,o.arm,VERSUS_EXPERIMENT,o.cause,Math.round(o.duration),JSON.stringify(o.players));
}
