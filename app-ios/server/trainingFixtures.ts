import type { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { derivePassword } from './passwordReset';
import { catalog, fail } from './trainingEngine';
import { initTraining, recommendations, trainingRequest, findQuestion } from './training';
import type { FixtureContext, Suggestion } from '../src/training/types';

const enabled = () => process.env.APP_ENV === 'staging';
const ready = new WeakSet<DatabaseSync>();
export function initTrainingFixtures(db: DatabaseSync) {
  if (!enabled() || ready.has(db)) return;
  initTraining(db);
  db.exec(`CREATE TABLE IF NOT EXISTS training_fixture_packs(id TEXT PRIMARY KEY,user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,as_of INTEGER NOT NULL,last_received INTEGER NOT NULL,selected TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS training_fixture_cases(pack TEXT NOT NULL REFERENCES training_fixture_packs(id) ON DELETE CASCADE,id TEXT NOT NULL,owner TEXT UNIQUE NOT NULL,metadata TEXT NOT NULL,PRIMARY KEY(pack,id));`);
  db.exec(`CREATE TABLE IF NOT EXISTS training_fixture_generations(owner TEXT PRIMARY KEY,revision INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS training_fixture_resets(id TEXT PRIMARY KEY,owner TEXT NOT NULL,created INTEGER NOT NULL,snapshot TEXT NOT NULL);`);
  ready.add(db);
}
export function fixtureImportAuthorized(authorization?: string) {
  const token = process.env.STAGING_FIXTURE_IMPORT_TOKEN;
  if (!enabled() || !token || !/^[a-f0-9]{64}$/.test(token)) return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(authorization ?? ''), digest('Bearer ' + token));
}
const integer = (x: unknown, min: number, max: number): x is number => Number.isSafeInteger(x) && Number(x) >= min && Number(x) <= max;
const fields = ['skill','mode','meanMs','targetMs','milestones','stage','credits','evidenceQuality','budgetMeasured'] as const;
export const fixtureComparison = (actual: Suggestion[], expected: Suggestion[]) => JSON.stringify(actual.map(x => Object.fromEntries(fields.map(k => [k, x[k] ?? null])))) === JSON.stringify(expected.map(x => Object.fromEntries(fields.map(k => [k, x[k] ?? null]))));

/** One-time staging bootstrap. No source identifiers, contacts or production credentials are accepted. */
export async function importTrainingFixtures(db: DatabaseSync, input: any) {
  if (!enabled()) fail('Không có tính năng này.', 404);
  initTrainingFixtures(db);
  if (db.prepare('SELECT 1 FROM training_fixture_packs LIMIT 1').get()) fail('Bộ test đã được nạp.', 409);
  if (!input || !/^[a-z0-9-]{8,60}$/.test(input.id) || !integer(input.asOf, 1, Date.now()) || !integer(input.lastReceivedAt, 1, input.asOf) || !Array.isArray(input.cases) || input.cases.length !== 12) fail('Bộ test không hợp lệ.');
  const a = input.account;
  if (!a || !/^huy_test_[a-z0-9]{6}$/.test(a.username) || typeof a.password !== 'string' || a.password.length < 20 || a.password.length > 128) fail('Tài khoản test không hợp lệ.');
  const ids = new Set<string>(); let count = 0;
  const cases = input.cases.map((c: any) => {
    if (!c || !/^(real-\d{2}|control-(p2|c8))$/.test(c.id) || ids.has(c.id) || !['real','synthetic'].includes(c.source) || !integer(c.tier, 1, 5) || typeof c.completed !== 'boolean' || !Array.isArray(c.runs) || c.runs.length > 100 || !Array.isArray(c.expected) || c.expected.length > 2) fail('Hồ sơ test không hợp lệ.');
    ids.add(c.id);
    if ((c.source === 'real') !== c.id.startsWith('real-')) fail('Nhãn nguồn không khớp.');
    const runs = c.runs.map((r: any, j: number) => {
      const x = r?.result;
      if (!x || !['sprint','blitz','zen'].includes(x.mode) || !integer(r.created, input.asOf - 7*86400000, input.asOf) || typeof r.timing !== 'boolean' || !Array.isArray(x.log) || x.log.length > 1000 || !integer(x.correct, 0, 1000) || !integer(x.durationMs, 0, 86400000) || !integer(x.penalty ?? 0, 0, 86400000)) fail('Lượt test không hợp lệ.');
      // Historical exports lack interruption metadata. Never certify their clocks.
      if (c.source === 'real' && r.timing) fail('Lịch sử thật không đủ xác nhận timing.');
      const log = x.log.map((q: any) => {
        if (++count > 12000 || typeof q.q !== 'string' || q.q.length > 100 || (!/^[\d\s+−–\-×÷*/().,%=?:√^²³]+$/.test(q.q) && !findQuestion(q.q,q.skill)) || q.skill != null && !catalog.some(item => item.id === q.skill) || typeof q.correct !== 'boolean' || q.ms != null && !integer(q.ms, 0, 86400000)) fail('Câu test không hợp lệ.');
        return {q:q.q,skill:q.skill,correct:q.correct,...(q.ms == null ? {} : {ms:q.ms}),skipped:q.skipped === true,timedOut:q.timedOut === true};
      });
      if (x.rules != null && !/^[sbt]\d+$/.test(x.rules) || x.sprintTier != null && !integer(x.sprintTier,1,5) || x.masteryVersion != null && x.masteryVersion !== 'sprint-mastery-v3') fail('Phiên bản test không hợp lệ.');
      return {id:c.id+'-run-'+String(j+1).padStart(2,'0'),created:r.created,timing:r.timing,result:{mode:x.mode,rules:x.rules,sprintTier:x.sprintTier,masteryVersion:x.masteryVersion,correct:x.correct,durationMs:x.durationMs,penalty:x.penalty??0,log}};
    });
    const expected = c.expected.map((g:any) => {
      if (!catalog.some(item => item.id === g.skill) || !['accuracy','speed'].includes(g.mode) || !Array.isArray(g.credits) || !Array.isArray(g.milestones)) fail('Kỳ vọng test không hợp lệ.');
      return Object.fromEntries(fields.map(k=>[k,g[k]??null])) as unknown as Suggestion;
    });
    return {id:c.id,label:c.source === 'real'?'Hồ sơ '+c.id.slice(5):'Mô phỏng '+c.id.slice(8).toUpperCase(),source:c.source,tier:c.tier,completed:c.completed,runs,expected};
  });
  if (cases.filter((c:any)=>c.source==='real').length !== 10 || !ids.has('control-p2') || !ids.has('control-c8')) fail('Cần 10 hồ sơ thật và 2 ca mô phỏng.');
  const salt = randomBytes(16).toString('hex'), hash = (await derivePassword(a.password, salt)).toString('hex'), user = randomUUID();
  db.exec('BEGIN IMMEDIATE');
  try {
    // Recheck after password derivation, which yields to other requests.
    if (db.prepare('SELECT 1 FROM training_fixture_packs LIMIT 1').get()) fail('Bộ test đã được nạp.',409);
    db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(user,a.username,'Huy test',salt,hash);
    db.prepare('INSERT INTO recovery_emails VALUES(?,?,?)').run(user,a.username+'@example.invalid',Date.now());
    db.prepare('INSERT INTO training_fixture_packs VALUES(?,?,?,?,?)').run(input.id,user,input.asOf,input.lastReceivedAt,cases[0].id);
    for (const c of cases) {
      const owner = 'fixture:'+user+':'+c.id;
      db.prepare('INSERT INTO sprint_mastery_state VALUES(?,?,?)').run(owner,c.tier,+c.completed);
      const metadata = {...c,runs:undefined,runCount:c.runs.length,questionCount:c.runs.reduce((n:number,r:any)=>n+r.result.log.length,0)};
      db.prepare('INSERT INTO training_fixture_cases VALUES(?,?,?,?)').run(input.id,c.id,owner,JSON.stringify(metadata));
      for (const r of c.runs) db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(input.id+':'+r.id,owner,JSON.stringify(r.result),+r.timing,r.created);
      if (!fixtureComparison(recommendations(db,owner,input.asOf),c.expected)) fail('Gợi ý khác bộ kiểm chứng độc lập: '+c.id,409);
    }
    db.exec('COMMIT');
    return {ok:true,cases:cases.length,real:10,synthetic:2};
  } catch(e) { db.exec('ROLLBACK'); throw e; }
}
export function fixtureContext(db: DatabaseSync, actor: string): {owner:string;asOf:number;fixture:FixtureContext} | null {
  if (!enabled() || !actor.startsWith('u:')) return null;
  initTrainingFixtures(db);
  const p = db.prepare('SELECT * FROM training_fixture_packs WHERE user_id=?').get(actor.slice(2));
  if (!p) return null;
  const cases = db.prepare('SELECT id,owner,metadata FROM training_fixture_cases WHERE pack=? ORDER BY id DESC').all(p.id).map(r=>({...JSON.parse(String(r.metadata)),owner:String(r.owner)}));
  // Keep real profiles first and synthetic controls last.
  cases.sort((a,b)=>a.id.startsWith('real-')!==b.id.startsWith('real-')?(a.id.startsWith('real-')?-1:1):a.id.localeCompare(b.id));
  const selected = cases.find(c=>c.id===p.selected)!;
  return {owner:selected.owner,asOf:Number(p.as_of),fixture:{revision:Number(db.prepare('SELECT revision FROM training_fixture_generations WHERE owner=?').get(selected.owner)?.revision??0),selected:selected.id,asOf:Number(p.as_of),lastReceivedAt:Number(p.last_received),cases:cases.map(({owner,...c})=>c)}};
}
export function fixtureTraining(db:DatabaseSync,actor:string,request:unknown,now:number,hub:boolean) {
  const ctx = fixtureContext(db,actor);
  if (ctx && request && ((request as any).fixtureCase !== ctx.fixture.selected || ((request as any).fixtureRevision ?? 0) !== ctx.fixture.revision)) fail('Hồ sơ test đã đổi. Tải lại trước khi thao tác.',409);
  const state = trainingRequest(db,ctx?.owner??actor,request,now,hub,ctx?.asOf??now);
  return {...state,...(ctx?{fixture:ctx.fixture,...(hub?{suggestions:recommendations(db,ctx.owner,ctx.asOf,true)}:{})}:{})};
}
export function selectTrainingFixture(db:DatabaseSync,actor:string,input:any) {
  const ctx=fixtureContext(db,actor);
  if (!ctx) fail('Không có bộ test cho tài khoản này.',404);
  if (input?.previousCase !== ctx.fixture.selected) fail('Hồ sơ test đã đổi. Tải lại trước.',409);
  if (!ctx.fixture.cases.some(c=>c.id===input.caseId)) fail('Hồ sơ test không hợp lệ.');
  if(input?.reset===true) {
    if(input.caseId!==ctx.fixture.selected || (input.previousRevision??0)!==ctx.fixture.revision)fail('Hồ sơ test đã đổi. Tải lại trước.',409);
    db.exec('BEGIN IMMEDIATE');
    try {
      const snapshot={state:db.prepare('SELECT state FROM training_owners WHERE owner=?').get(ctx.owner),
        requests:db.prepare('SELECT * FROM training_requests WHERE owner=?').all(ctx.owner),
        results:db.prepare('SELECT * FROM training_results WHERE owner=?').all(ctx.owner)};
      db.prepare('INSERT INTO training_fixture_resets VALUES(?,?,?,?)').run(randomUUID(),ctx.owner,Date.now(),JSON.stringify(snapshot));
      db.prepare('DELETE FROM training_owners WHERE owner=?').run(ctx.owner);
      db.prepare('DELETE FROM training_requests WHERE owner=?').run(ctx.owner);
      db.prepare('DELETE FROM training_results WHERE owner=?').run(ctx.owner);
      db.prepare('INSERT INTO training_fixture_generations VALUES(?,1) ON CONFLICT(owner) DO UPDATE SET revision=revision+1').run(ctx.owner);
      db.exec('COMMIT');
    } catch(e) {db.exec('ROLLBACK');throw e;}
  }
  if (input.caseId!==ctx.fixture.selected) {
    const old=trainingRequest(db,ctx.owner,null);
    if (old.session) trainingRequest(db,ctx.owner,{action:'leave',requestId:'fixture-leave-'+randomUUID(),sessionId:old.session.id,revision:old.session.revision},Date.now());
    if(old.operationSession)trainingRequest(db,ctx.owner,{policyVersion:'practice-operation-v1',action:'leave',requestId:'fixture-operation-leave-'+randomUUID(),sessionId:old.operationSession.id,revision:old.operationSession.revision},Date.now());
    db.prepare('UPDATE training_fixture_packs SET selected=? WHERE user_id=?').run(input.caseId,actor.slice(2));
  }
  return fixtureTraining(db,actor,null,Date.now(),true);
}
export function fixtureAudit(db:DatabaseSync,actor:string) {
  const ctx=fixtureContext(db,actor);
  if (!ctx) fail('Không có bộ test cho tài khoản này.',404);
  return db.prepare('SELECT result,timing,created FROM training_game_evidence WHERE owner=? ORDER BY created DESC,id ASC').all(ctx.owner).map((r,i)=>({id:'Lượt '+(i+1),timing:!!r.timing,result:JSON.parse(String(r.result))}));
}
