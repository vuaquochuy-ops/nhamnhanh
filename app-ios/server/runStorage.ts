import {recordTrainingGame,claimTraining} from './training';
import {trainingEnabled} from './trainingFeature';
import {newTowerReplay,replayTowerChunk,towerReplayResult,TOWER_CHUNK_SIZE,type TowerReplay} from './towerReplay';
import { initSprintMastery, reserveMastery, finishMastery, claimMastery, masteryReceipt } from './sprintMastery';
import { isMasteryVersion, MASTERY_VERSION } from '../src/engine/sprintMastery';
import { initSprintField, sprintField, scoreField } from './sprintField';
import type { DatabaseSync } from 'node:sqlite';
import { randomBytes,createHash } from 'node:crypto';
import { RULESET, supportedRules, type ModeId, type RunResult } from '../src/engine/modes';
import { verifyRun } from './verifyRun';
import { applyRatedRun,applyRatedChunks, currentRating } from './ratings';

export function initRunStorage(db: DatabaseSync) {
  initSprintMastery(db);
  initSprintField(db);
  // Tính sẵn phân phối kỷ lục ngoài request để ticket đầu tiên sau khởi động cũng có dữ liệu.
  for (let tier = 1; tier <= 5; tier++) sprintField(db, MASTERY_VERSION, tier, '');
  db.exec(`CREATE TABLE IF NOT EXISTS tower_streams(ticket TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id) ON DELETE CASCADE,state TEXT NOT NULL,next_seq INTEGER NOT NULL DEFAULT 0,finished INTEGER NOT NULL DEFAULT 0,final_duration INTEGER);
  CREATE TABLE IF NOT EXISTS tower_chunks(ticket TEXT NOT NULL REFERENCES tower_streams(ticket) ON DELETE CASCADE,seq INTEGER NOT NULL,digest TEXT NOT NULL,log TEXT NOT NULL,PRIMARY KEY(ticket,seq));
  CREATE TABLE IF NOT EXISTS tower_receipts(ticket TEXT PRIMARY KEY REFERENCES tower_streams(ticket) ON DELETE CASCADE,user_id TEXT REFERENCES users(id) ON DELETE CASCADE,play TEXT UNIQUE,finished INTEGER NOT NULL,rules TEXT NOT NULL,ranked INTEGER NOT NULL,duration INTEGER NOT NULL,floor INTEGER NOT NULL,correct INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS tower_rollouts(version TEXT PRIMARY KEY,activated INTEGER NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS guest_tickets(
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, mode TEXT NOT NULL, seed INTEGER NOT NULL,
    started INTEGER NOT NULL, rules TEXT NOT NULL, ranked INTEGER NOT NULL DEFAULT 1,
    result TEXT, claimed_user TEXT REFERENCES users(id));
    CREATE INDEX IF NOT EXISTS guest_owner ON guest_tickets(owner, claimed_user);`);
  for(const c of ['sprint_tier INTEGER','mastery_version TEXT']){try{db.exec('ALTER TABLE runs ADD COLUMN '+c);}catch{}}
  for (const table of ['tickets', 'runs']) {
    try { db.exec(`ALTER TABLE ${table} ADD COLUMN ranked INTEGER NOT NULL DEFAULT 1`); } catch { /* Cột đã có. */ }
  }
}

function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try { const result = fn(); db.exec('COMMIT'); return result; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Lưu tổng do server chấm lại, chỉ ván xếp hạng mới cập nhật NQ. */
function insertRun(db: DatabaseSync, user: string, id: string, r: RunResult, ranked: number, created: number) {
  const existing = db.prepare('SELECT id FROM runs WHERE id=?').get(id);
  if (existing) return currentRating(db, user);
  db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,floor,created,rules,ranked,sprint_tier,mastery_version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(id, user, r.mode, r.mode === 'sprint' ? r.durationMs : r.score, r.score,
      r.correct, r.durationMs, r.zen?.floor ?? null, created, r.rules!, ranked,r.sprintTier??null,r.masteryVersion??null);
  if(ranked&&r.rules==='t4'&&db.prepare('SELECT 1 FROM tower_streams WHERE ticket=?').get(id)){
    function* chunks(){for(const row of db.prepare('SELECT log FROM tower_chunks WHERE ticket=? ORDER BY seq').iterate(id))yield JSON.parse(String(row.log)) as RunResult['log'];}
    return applyRatedChunks(db,user,id,chunks(),r.mode,Date.now(),r.rules);
  }
  return ranked ? applyRatedRun(db, user, id, r.log, r.mode, Date.now(), r.rules) : null;
}

export function startTicket(db: DatabaseSync, user: string | null, owner: string, mode: ModeId, challengeSeed?: number, masteryVersion?: string, requestedRules?: string) {
  const rules=mode==='zen'?(requestedRules??'t3'):RULESET[mode];
  if(!supportedRules(mode,rules))throw Error('Luật chơi không được hỗ trợ.');
  const id = randomBytes(16).toString('hex');
  const seed = challengeSeed ?? (randomBytes(4).readUInt32LE(0) & 0x7fffffff);
  let ranked = challengeSeed === undefined ? 1 : 0;
  const now = Date.now();
  if(mode==='zen'&&rules==='t4')db.prepare('INSERT OR IGNORE INTO tower_rollouts VALUES(?,?)').run('t4',now);
  const masteryOwner=user?'u:'+user:'g:'+owner;
  const mastery=mode==='sprint'&&challengeSeed===undefined&&isMasteryVersion(masteryVersion)?reserveMastery(db,masteryOwner,id,now,masteryVersion):undefined;
  // Phân phối kỷ lục cùng bậc cho màn kết quả; chỉ đọc bản đã tính sẵn.
  const field=mastery?sprintField(db,masteryVersion!,mastery.tier,masteryOwner,now):challengeSeed===undefined&&(mode==='blitz'||mode==='zen')?scoreField(db,mode,rules,masteryOwner,now,user?['g:'+owner]:[]):undefined;
  if(mastery&&mastery.tier>1)ranked=0;
  if (user) db.prepare('INSERT INTO tickets(id,user_id,mode,seed,started,rules,ranked) VALUES(?,?,?,?,?,?,?)')
    .run(id, user, mode, seed, now, rules, ranked);
  else db.prepare('INSERT INTO guest_tickets(id,owner,mode,seed,started,rules,ranked) VALUES(?,?,?,?,?,?,?)')
    .run(id, owner, mode, seed, now, rules, ranked);
  return { id, seed, rules, ranked: !!ranked, userId: user, ...(mastery?{mastery,sprintTier:mastery.tier,masteryVersion}:{} ), ...(field?{field}:{}) };
}

interface Ticket { id: string; mode: ModeId; seed: number; started: number; rules: string; ranked: number; used?: number; result?: string | null; claimed_user?: string | null }
function towerTicket(db: DatabaseSync, user: string | null, owner: string | null, id: unknown) {
  if (typeof id !== 'string') throw new Error('Thiếu mã ván.');
  const account = user ? db.prepare('SELECT * FROM tickets WHERE id=? AND user_id=?').get(id, user) as unknown as Ticket | undefined : undefined;
  const guest = account ? undefined : db.prepare('SELECT * FROM guest_tickets WHERE id=? AND ((owner=? AND claimed_user IS NULL) OR claimed_user=?)').get(id, owner ?? '', user ?? '') as unknown as Ticket | undefined;
  const ticket = account ?? guest;
  if (!ticket || ticket.mode !== 'zen' || ticket.rules !== 't4') throw new Error('Ván leo tháp không thuộc phiên này hoặc dùng luật khác.');
  return { ticket, guest: !!guest };
}

/** Client supplies a seed only for an explicitly unranked offline import. */
export function startLocalTower(db: DatabaseSync, user: string, id: unknown, seed: unknown, duration: unknown) {
  if (typeof id !== 'string' || !/^[a-z0-9-]{8,100}$/.test(id) || !Number.isSafeInteger(seed) || Number(seed) < 0 || Number(seed) > 0xffffffff || !Number.isSafeInteger(duration) || Number(duration) <= 0) throw new Error('Ván trên máy không hợp lệ.');
  const key = `local:${user}:${id}`;
  const old = db.prepare('SELECT seed FROM tickets WHERE id=? AND user_id=?').get(key, user);
  if (old && old.seed !== seed) throw new Error('Bộ đề ván trên máy đã thay đổi.');
  if (!old) db.prepare('INSERT INTO tickets(id,user_id,mode,seed,started,rules,ranked) VALUES(?,?,?,?,?,?,0)').run(key, user, 'zen', Number(seed), Date.now() - Number(duration), 't4');
  return { ticket: key };
}

/** Each accepted sequence is atomic and idempotent. A checkpoint is transport state,
 * not a way to enter a ranked tower above floor 1 or pause its clock.
 */
export function appendTowerChunk(db: DatabaseSync, user: string | null, owner: string | null, id: unknown, seq: unknown, log: unknown, timing?:unknown) {
  const { ticket } = towerTicket(db, user, owner, id);
  if (!Number.isSafeInteger(seq) || Number(seq) < 0 || !Array.isArray(log) || log.length > TOWER_CHUNK_SIZE) throw new Error('Đoạn nhật ký không hợp lệ.');
  // Hash semantic input only. d/score/contract labels are server-derived and may
  // be omitted by compact offline storage without changing an accepted sequence.
  const digest = createHash('sha256').update(JSON.stringify(log.map(e => [e?.q,e?.typed,e?.t,e?.ms,!!e?.skipped,!!e?.timedOut]))).digest('hex');
  return transaction(db, () => {
    let row = db.prepare('SELECT * FROM tower_streams WHERE ticket=?').get(ticket.id) as { state: string; next_seq: number; finished: number } | undefined;
    const old = db.prepare('SELECT digest FROM tower_chunks WHERE ticket=? AND seq=?').get(ticket.id, Number(seq));
    if (old) {
      if (old.digest !== digest) throw new Error('Đoạn nhật ký đã được gửi với nội dung khác.');
      return { nextSeq: row!.next_seq };
    }
    if (ticket.used || ticket.result || row?.finished) throw new Error('Ván đã kết thúc.');
    if (Number(seq) !== (row?.next_seq ?? 0)) throw new Error('Đoạn nhật ký chưa đúng thứ tự.');
    const prior: TowerReplay = row ? JSON.parse(row.state) : newTowerReplay(ticket.seed);
    const duration = log.length ? log[log.length - 1]?.t : prior.previousAt;
    if (!Number.isSafeInteger(duration) || duration > Date.now() - ticket.started + 1000) throw new Error('Thời gian ván chơi không hợp lệ.');
    const verified = replayTowerChunk(prior, log, duration);
    if (!row) db.prepare('INSERT INTO tower_streams(ticket,user_id,state) VALUES(?,?,?)').run(ticket.id, user, JSON.stringify(prior));
    const flags=Array.isArray(timing)&&timing.length===verified.log.length&&timing.every(v=>typeof v==='boolean')?timing:null;
    const chunk=verified.log.map((q,i)=>({...q,...(flags?{trainingTimingValid:flags[i]}:{})}));
    db.prepare('INSERT INTO tower_chunks(ticket,seq,digest,log) VALUES(?,?,?,?)').run(ticket.id, Number(seq), digest, JSON.stringify(chunk));
    db.prepare('UPDATE tower_streams SET state=?,next_seq=next_seq+1 WHERE ticket=?').run(JSON.stringify(verified.state), ticket.id);
    recordTowerEvidence(db,user,owner,ticket,verified.state,duration);
    return { nextSeq: Number(seq) + 1 };
  });
}

function recordTowerEvidence(db:DatabaseSync,user:string|null,owner:string|null,ticket:Ticket,state:TowerReplay,duration:number){
 if(!trainingEnabled()||!duration||ticket.id.startsWith('local:'))return;
 const log=db.prepare('SELECT log FROM tower_chunks WHERE ticket=? ORDER BY seq').all(ticket.id).flatMap(r=>JSON.parse(String(r.log)));
 const flags=log.map(q=>q.trainingTimingValid);
 recordTrainingGame(db,user?'u:'+user:'g:'+owner,ticket.id,{...towerReplayResult(state,duration,log),...(flags.every(f=>typeof f==='boolean')?{trainingQuestionTiming:flags}:{})},false);
}

export function finishTowerRun(db: DatabaseSync, user: string | null, owner: string | null, id: unknown, seq: unknown, durationMs: unknown, play?:unknown) {
  const { ticket, guest } = towerTicket(db, user, owner, id);
  if (!Number.isSafeInteger(seq) || Number(seq) < 1 || !Number.isSafeInteger(durationMs) || Number(durationMs) <= 0) throw new Error('Tổng kết leo tháp không hợp lệ.');
  return transaction(db, () => {
    const row = db.prepare('SELECT * FROM tower_streams WHERE ticket=?').get(ticket.id) as { state: string; next_seq: number; finished: number; final_duration: number | null } | undefined;
    if (!row || row.next_seq !== seq) throw new Error('Nhật ký chưa được gửi đủ.');
    if (row.finished && row.final_duration !== durationMs) throw new Error('Thời gian ván đã kết thúc không được thay đổi.');
    const trusted = towerReplayResult(JSON.parse(row.state), Number(durationMs));
    recordTowerEvidence(db,user,owner,ticket,JSON.parse(row.state),Number(durationMs));
    if (trusted.durationMs > Date.now() - ticket.started + 1000) throw new Error('Thời gian ván chơi không hợp lệ.');
    let rating = null;
    if (guest && !ticket.result) db.prepare('UPDATE guest_tickets SET result=? WHERE id=?').run(JSON.stringify(trusted), ticket.id);
    if (user) {
      rating = insertRun(db, user, ticket.id, trusted, ticket.ranked, Date.now());
      db.prepare('UPDATE tower_streams SET user_id=? WHERE ticket=?').run(user, ticket.id);
      db.prepare('UPDATE tower_receipts SET user_id=? WHERE ticket=?').run(user,ticket.id);
      if (guest) db.prepare('UPDATE guest_tickets SET claimed_user=? WHERE id=?').run(user, ticket.id);
      else db.prepare('UPDATE tickets SET used=1 WHERE id=?').run(ticket.id);
    }
    // First finalization owns the analytics binding. Retrying the same ticket
    // under another client play must never make that second play look completed.
    // Metadata failures cannot reject an otherwise valid saved game.
    if(!row.finished){
      const validPlay=typeof play==='string'&&/^[a-f0-9]{32}$/.test(play)?play:null;
      const available=validPlay&&!db.prepare('SELECT 1 FROM tower_receipts WHERE play=?').get(validPlay)?validPlay:null;
      db.prepare('INSERT OR IGNORE INTO tower_receipts VALUES(?,?,?,?,?,?,?,?,?)').run(ticket.id,user,available,Date.now(),'t4',ticket.ranked,trusted.durationMs,trusted.zen!.floor,trusted.correct);
    }
    db.prepare('UPDATE tower_streams SET finished=1,final_duration=? WHERE ticket=?').run(Number(durationMs),ticket.id);
    return { status: user ? 'account' as const : 'guest' as const, ranked: !!ticket.ranked, rating };
  });
}
export function saveTicket(db: DatabaseSync, user: string | null, owner: string | null, id: unknown, input: RunResult) {
  const key = typeof id === 'string' ? id : '';
  let guest = false;
  let ticket = user ? db.prepare('SELECT * FROM tickets WHERE id=? AND user_id=?').get(key, user) as unknown as Ticket | undefined : undefined;
  if (!ticket) {
    guest = true;
    ticket = db.prepare('SELECT * FROM guest_tickets WHERE id=? AND ((owner=? AND claimed_user IS NULL) OR claimed_user=?)')
      .get(key, owner ?? '', user ?? '') as unknown as Ticket | undefined;
  }
  // Ticket từ bản cũ có thể đã bị dọn sau 24 giờ; ván đã lưu vẫn xác nhận được theo chủ sở hữu.
  if (!ticket && user) {
    const saved = db.prepare('SELECT mode,ranked FROM runs WHERE id=? AND user_id=?').get(key, user) as {mode: string; ranked: number} | undefined;
    if (saved?.mode === input?.mode) return { status: 'account' as const, ranked: !!saved.ranked, rating: saved.ranked ? currentRating(db, user) : null };
  }
  if (!ticket || ticket.mode !== input?.mode || ticket.seed !== input?.seed)
    throw new Error('Ván chơi chưa được xác thực hoặc đã thuộc tài khoản khác.');
  if (!guest && ticket.used) return { mastery:masteryReceipt(db,ticket.id), status: 'account' as const, ranked: !!ticket.ranked, rating: ticket.ranked ? currentRating(db, user!) : null };
  // Ván khách đã chấm trước khi đổi luật vẫn chuyển được; không chấm lại bằng luật mới.
  if (guest && ticket.result) {
    const trusted = JSON.parse(ticket.result) as RunResult;
    if (user) transaction(db, () => {
      insertRun(db, user, ticket!.id, trusted, ticket!.ranked, ticket!.started);
      db.prepare('UPDATE guest_tickets SET claimed_user=? WHERE id=?').run(user, ticket!.id);
    });
    return { mastery:masteryReceipt(db,ticket.id), status: user ? 'account' as const : 'guest' as const, ranked: !!ticket.ranked, rating: user && ticket.ranked ? currentRating(db, user) : null };
  }
  if (!supportedRules(ticket.mode, ticket.rules ?? 'v1') || input.rules !== ticket.rules) {
    const e = new Error('Luật chơi đã đổi. Ván này được giữ trên máy; tải lại trang để chơi luật mới.');
    Object.assign(e, { status: 409 }); throw e;
  }
  const assignment=db.prepare('SELECT tier,version FROM sprint_mastery_attempts WHERE ticket=?').get(key) as any;
  if(assignment?(input.sprintTier!==assignment.tier||input.masteryVersion!==assignment.version):(input.sprintTier!==undefined||input.masteryVersion!==undefined))throw new Error('Bậc của ván không khớp lượt đã cấp.');
  if(ticket.rules==='t4'&&db.prepare('SELECT 1 FROM tower_streams WHERE ticket=?').get(ticket.id))throw Error('Ván này đang gửi theo đoạn; cần tổng kết đủ nhật ký.');
  const r = verifyRun(input);
  const realDuration = r.durationMs - (r.mode === 'sprint' ? r.penalty : 0);
  if (realDuration > Date.now() - ticket.started + 1000) throw new Error('Thời gian ván chơi không hợp lệ.');
  return transaction(db, () => {
    recordTrainingGame(db,user?'u:'+user:'g:'+owner,ticket!.id,r,input.trainingTimingValid===true);
    let rating = null;
    if (guest) db.prepare('UPDATE guest_tickets SET result=? WHERE id=?').run(JSON.stringify(r), ticket!.id);
    if (user) {
      rating = insertRun(db, user, ticket!.id, r, ticket!.ranked, Date.now());
      if (guest) db.prepare('UPDATE guest_tickets SET claimed_user=? WHERE id=?').run(user, ticket!.id);
      else db.prepare('UPDATE tickets SET used=1 WHERE id=?').run(ticket!.id);
    }
    const mastery=finishMastery(db,ticket!.id,r.durationMs);
    return { status: user ? 'account' as const : 'guest' as const, ranked: !!ticket!.ranked, rating, mastery };
  });
}

/** Chuyển tất cả ván khách trên trình duyệt này đúng một lần, gắn cả ván chưa gửi xong. */
export function claimGuestRuns(db: DatabaseSync, owner: string | null, user: string, inTransaction = false): number {
  if (!owner) return 0;
  const claim = () => {
    const rows = db.prepare('SELECT * FROM guest_tickets WHERE owner=? AND claimed_user IS NULL ORDER BY started,id')
      .all(owner) as unknown as Ticket[];
    let count = 0;
    for (const row of rows) if (row.result) {
      insertRun(db, user, row.id, JSON.parse(row.result), row.ranked, row.started); count++;
    }
    db.prepare('UPDATE guest_tickets SET claimed_user=? WHERE owner=? AND claimed_user IS NULL').run(user, owner);
    for(const row of rows){db.prepare('UPDATE tower_streams SET user_id=? WHERE ticket=?').run(user,row.id);db.prepare('UPDATE tower_receipts SET user_id=? WHERE ticket=?').run(user,row.id);}
    claimMastery(db,'g:'+owner,'u:'+user);
    claimTraining(db,'g:'+owner,'u:'+user);
    return count;
  };
  return inTransaction ? claim() : transaction(db, claim);
}
export function guestRunCount(db: DatabaseSync, owner: string | null): number {
  return owner ? (db.prepare('SELECT COUNT(*) AS n FROM guest_tickets WHERE owner=? AND result IS NOT NULL AND claimed_user IS NULL').get(owner) as { n: number }).n : 0;
}

/** Ván không có mạng vẫn nhập được vào hồ sơ riêng; không dùng thời gian tự khai để xếp hạng. */
export function importLocalRun(db: DatabaseSync, user: string, id: unknown, input: RunResult) {
  if (typeof id !== 'string' || !/^[a-z0-9-]{8,100}$/.test(id)) throw new Error('Mã ván trên máy không hợp lệ.');
  const key = `local:${user}:${id}`;
  if (!db.prepare('SELECT id FROM runs WHERE id=?').get(key)) {
    const r = verifyRun(input);
    transaction(db, () => insertRun(db, user, key, r, 0, Date.now()));
  }
  return { status: 'account' as const, ranked: false, rating: null };
}
