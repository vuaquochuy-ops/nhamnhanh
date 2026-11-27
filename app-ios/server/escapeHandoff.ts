import {registerSafetySubject,safetySuspended} from './safety';
import {claimVersusGuest} from './versusHistory';
import {measureCreated,measureRedeemed} from './handoffMeasure';
import {resolveGuestOwner} from './homescreenHandoff';
import {createHash,randomBytes} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {cleanSnapshot,IN_APP_BROWSERS,type EscapeSnapshot,type InAppBrowser,type EscapeSurface} from '../src/engine/escapeFlow';
import {claimMastery} from './sprintMastery';
import {claimTraining} from './training';
import {claimGuestRuns} from './runStorage';

export const HANDOFF_TTL = 15 * 60000;
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
interface Capsule { actor:string|null; surface:EscapeSurface; escapeMethod?:'auto'|'prompt'; guestToken: string | null; sourceVisitor: string | null; inApp: InAppBrowser; created: number; expires: number; snapshot: EscapeSnapshot; mode?: string; pb?:number; completed:number; bytes:number }
// Short-lived capabilities and the guest cookie never enter a URL, SQLite or logs.
// A server restart invalidates outstanding capsules; the source can create a fresh one.
export class EscapeHandoffs {
  private capsules = new Map<string,Capsule>();
  create(input:any, guestToken:string|null, now=Date.now(),db?:DatabaseSync,actor:string|null=null) {
    if (!input || !IN_APP_BROWSERS.includes(input.inApp)) throw new Error('handoff_invalid');
    const surface:EscapeSurface=input.surface==='group'?'group':input.surface==='versus'?'versus':'solo';
    const snapshot=cleanSnapshot(input.snapshot,surface);
    for(const [key,row] of this.capsules) if(row.expires<=now)this.capsules.delete(key);
    // One active capsule per guest: repeated rounds/refreshes cannot grow memory unbounded.
    if(guestToken)for(const [key,row] of this.capsules)if(row.guestToken===guestToken)this.capsules.delete(key);
    const bytes=new TextEncoder().encode(JSON.stringify(snapshot)).byteLength;
    if(this.capsules.size>=10000||[...this.capsules.values()].reduce((n,row)=>n+row.bytes,0)+bytes>64*1024*1024)throw new Error('handoff_busy');
    const code=randomBytes(24).toString('base64url');
    this.capsules.set(digest(code),{actor,surface,guestToken,snapshot,inApp:input.inApp,escapeMethod:input.escapeMethod==='auto'?'auto':'prompt',sourceVisitor:/^[a-f0-9]{32}$/.test(input.visitor)?input.visitor:null,
      created:now,expires:now+HANDOFF_TTL,bytes,mode:['sprint','blitz','zen','group','versus'].includes(input.mode)?input.mode:undefined,pb:Number.isFinite(input.pb)?input.pb:undefined,completed:Number.isSafeInteger(input.completed)?Math.max(0,input.completed):0});
    measureCreated(db,'escape',code,now,now+HANDOFF_TTL,input.visitor,actor,input.inApp);
    return {code,expires:now+HANDOFF_TTL};
  }
  redeem(db:DatabaseSync, code:unknown, destinationToken:string|null, user:string|null, visitor:unknown, now=Date.now(), session?:unknown) {
    if(typeof code!=='string'||!/^[\w-]{32}$/.test(code))throw new Error('handoff_expired');
    const key=digest(code),row=this.capsules.get(key);
    if(!row||row.expires<=now){this.capsules.delete(key);throw new Error('handoff_expired');}
    const source=row.guestToken?resolveGuestOwner(db,digest(row.guestToken)):null;
    const destination=destinationToken?resolveGuestOwner(db,digest(destinationToken)):null;
    db.exec(`CREATE TABLE IF NOT EXISTS escape_redemptions(id TEXT PRIMARY KEY,source_visitor TEXT,destination_visitor TEXT,in_app TEXT NOT NULL,created INTEGER NOT NULL,redeemed INTEGER NOT NULL);`);
    if(!db.prepare('PRAGMA table_info(escape_redemptions)').all().some(c=>c.name==='destination_session'))db.exec('ALTER TABLE escape_redemptions ADD COLUMN destination_session TEXT');
    db.exec('CREATE INDEX IF NOT EXISTS escape_redemptions_destination ON escape_redemptions(destination_visitor, redeemed)');
    db.exec('BEGIN IMMEDIATE');
    try {
      if(source && user){claimGuestRuns(db,source,user,true);if(row.surface==='versus')claimVersusGuest(db,source,user);}
      else if(source && destination && source!==destination) {
        // Destination joins the same guest owner; never overwrite its stronger progress.
        claimMastery(db,'g:'+destination,'g:'+source);
        claimTraining(db,'g:'+destination,'g:'+source);
        db.prepare('UPDATE guest_tickets SET owner=? WHERE owner=? AND claimed_user IS NULL').run(source,destination);
      }
      if(row.surface==='group'){
        const credential=row.snapshot['group:credential:v1'];
        const identity=typeof credential==='string'&&/^[a-f0-9]{64}$/.test(credential)?db.prepare('SELECT player FROM group_credentials WHERE hash=?').get(digest(credential)):undefined;
        const prior=identity?db.prepare('SELECT s.owner,s.status,s.name FROM safety_aliases a JOIN safety_subjects s ON s.subject=a.subject WHERE a.alias=?').get('group:'+identity.player):undefined;
        const actor=user?'u:'+user:source?'g:'+source:destination?'g:'+destination:null;
        // A valid, scoped capsule proves the source's room credential. Rebind only that
        // identity to the destination's existing actor, so g_identify does not rotate it.
        // Never claim another source actor's identity or bypass an existing suspension.
        if(identity&&actor&&prior&&prior.status!=='suspended'&&!safetySuspended(String(prior.owner))&&
          (prior.owner===row.actor||String(prior.owner).startsWith('group:'))){
          registerSafetySubject(actor,row.snapshot['profile:name']??String(prior.name),'group:'+identity.player);
        }
      }
      db.prepare('INSERT INTO escape_redemptions(id,source_visitor,destination_visitor,in_app,created,redeemed,destination_session) VALUES(?,?,?,?,?,?,?)').run(key,row.sourceVisitor,typeof visitor==='string'&&/^[a-f0-9]{32}$/.test(visitor)?visitor:null,row.inApp,row.created,now,typeof session==='string'&&/^[a-f0-9]{32}$/.test(session)?session:null);
      measureRedeemed(db,code,now);db.exec('COMMIT');
    } catch(e) {db.exec('ROLLBACK');throw e;}
    this.capsules.delete(key);
    return {guestToken:!user?row.guestToken:null,snapshot:row.snapshot,surface:row.surface,escapeMethod:row.escapeMethod,sourceInApp:row.inApp,elapsedMs:now-row.created,mode:row.mode,pb:row.pb,completed:row.completed};
  }
}
export const escapeHandoffs=new EscapeHandoffs();
