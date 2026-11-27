import type { DatabaseSync } from 'node:sqlite';
import { AGES, MOTIVES, TRACKING_VERSION, vietnamDay } from '../src/engine/research';
import { FEEDBACK_SURVEY_VERSION as VERSION, SURVEY_DIMENSIONS } from '../src/engine/survey';
const hex = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v);
const modes = ['zen', 'blitz', 'sprint', 'versus', 'group'];
/** Chỉ thêm cột; không sửa câu trả lời hoặc lượt mời của A1. */
export function initSurvey(db: DatabaseSync) {
  const columns = new Set((db.prepare('PRAGMA table_info(research_surveys)').all() as { name: string }[]).map(r => r.name));
  for (const column of ['mode TEXT', 'device TEXT', 'fun INTEGER', 'difficulty INTEGER', 'input INTEGER', 'replay INTEGER', 'note TEXT', 'opened INTEGER', 'submitted_session TEXT', 'dismissed_session TEXT'])
    if (!columns.has(column.split(' ')[0])) db.exec('ALTER TABLE research_surveys ADD COLUMN ' + column);
  db.exec(`CREATE TABLE IF NOT EXISTS research_survey_manual(id TEXT PRIMARY KEY,visitor TEXT NOT NULL,session TEXT NOT NULL,user_id TEXT,mode TEXT,device TEXT,opened INTEGER NOT NULL,submitted INTEGER,first_response INTEGER NOT NULL DEFAULT 0,age TEXT,motive TEXT,fun INTEGER,difficulty INTEGER,input INTEGER,replay INTEGER,note TEXT);
    CREATE INDEX IF NOT EXISTS research_survey_manual_visitor ON research_survey_manual(visitor,submitted);`);
}
/** Mỗi lần góp ý chủ động có mã riêng; retry giữ nguyên dữ liệu, không ghi đè khảo sát đầu. */
function manualAction(db: DatabaseSync, b: any, user: string | null, now: number) {
  if (!hex(b.responseId) || b.version !== VERSION || !['open', 'skip', 'submit'].includes(b.action)) throw new Error('Góp ý không hợp lệ.');
  if (b.mode != null && !modes.includes(b.mode)) throw new Error('Chế độ khảo sát không hợp lệ.');
  const last = db.prepare('SELECT mode,device FROM research_events WHERE visitor=? ORDER BY occurred DESC LIMIT 1').get(b.visitor) as any;
  const finish = db.prepare("SELECT mode FROM research_events WHERE visitor=? AND type='finish' ORDER BY occurred DESC LIMIT 1").get(b.visitor) as any;
  const row = db.prepare('SELECT * FROM research_survey_manual WHERE id=?').get(b.responseId) as any;
  if (row && (row.visitor !== b.visitor || row.session !== b.session)) throw new Error('Góp ý không hợp lệ.');
  if (row?.submitted != null) return { ok: true, visible: false };
  if (b.action === 'open') {
    db.prepare('INSERT OR IGNORE INTO research_survey_manual(id,visitor,session,user_id,mode,device,opened) VALUES(?,?,?,?,?,?,?)').run(b.responseId, b.visitor, b.session, user, b.mode ?? finish?.mode ?? null, last?.device ?? null, now);
  } else if (!row) throw new Error('Hãy mở lại khảo sát.');
  else if (b.action === 'submit') {
    const age = b.age == null || b.age === '' ? null : b.age, motive = b.motive == null || b.motive === '' ? null : b.motive;
    if ((age !== null && !AGES.some(([id]) => id === age)) || (motive !== null && !MOTIVES.some(([id]) => id === motive))) throw new Error('Tuổi hoặc lý do chưa hợp lệ.');
    const { values, note } = feedbackValues(b, age, motive);
    const first = !rowsFor(db, b.visitor, user).some(r => r.version === VERSION && r.submitted !== null);
    db.exec('BEGIN');
    try {
      db.prepare('UPDATE research_survey_manual SET submitted=?,first_response=?,age=?,motive=?,fun=?,difficulty=?,input=?,replay=?,note=?,user_id=COALESCE(?,user_id) WHERE id=?').run(now, first ? 1 : 0, age, motive, ...values, note || null, user, b.responseId);
      if (first) db.prepare(`INSERT INTO research_surveys(visitor,version,user_id,mode,device,opened,submitted,submitted_session,age,motive,fun,difficulty,input,replay,note) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(visitor,version) DO UPDATE SET user_id=COALESCE(excluded.user_id,user_id),mode=excluded.mode,device=excluded.device,opened=COALESCE(opened,excluded.opened),submitted=excluded.submitted,submitted_session=excluded.submitted_session,age=excluded.age,motive=excluded.motive,fun=excluded.fun,difficulty=excluded.difficulty,input=excluded.input,replay=excluded.replay,note=excluded.note`)
        .run(b.visitor, VERSION, user, row.mode, row.device, row.opened, now, b.session, age, motive, ...values, note || null);
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  db.prepare('INSERT OR IGNORE INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(`${b.responseId}:${b.action}`, b.visitor, user, b.session, null, 'survey_' + b.action, row?.mode ?? b.mode ?? finish?.mode ?? null, now, now, TRACKING_VERSION, '{}', row?.device ?? last?.device ?? 'desktop', JSON.stringify({ surveyVersion: VERSION, manual: true }));
  return { ok: true, visible: b.action === 'open' };
}
function feedbackValues(b: any, age: string | null, motive: string | null) {
  const answers = b.answers ?? {};
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw new Error('Câu trả lời chưa hợp lệ.');
  const values = SURVEY_DIMENSIONS.map(d => {
    const value = answers[d.key];
    if (value == null) return null;
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error('Chọn một trong năm mức đánh giá.');
    return value as number;
  });
  if (b.note != null && typeof b.note !== 'string') throw new Error('Góp ý chưa hợp lệ.');
  const note = typeof b.note === 'string' ? b.note.trim().slice(0, 1000) : '';
  if (!values.some(v => v !== null) && !note && !age && !motive) throw new Error('Hãy trả lời ít nhất một câu hoặc đóng khảo sát.');
  return { values, note };
}
function rowsFor(db: DatabaseSync, visitor: string, user: string | null) {
  return db.prepare("SELECT * FROM research_surveys WHERE version IN ('A1','A2') AND (visitor=? OR (user_id=? AND user_id IS NOT NULL)) ORDER BY submitted DESC").all(visitor, user) as any[];
}
function sourceSeenToday(db:DatabaseSync,visitor:string,now:number){
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='escape_redemptions'").get())return false;
  const midnight=Date.parse(vietnamDay(now)+'T00:00:00+07:00');
  return !!db.prepare(`SELECT 1 FROM escape_redemptions e JOIN research_events s ON s.visitor=e.source_visitor
    WHERE e.destination_visitor=? AND e.redeemed BETWEEN ? AND ?
    AND s.type='survey_seen' AND s.occurred BETWEEN ? AND ? LIMIT 1`).get(visitor,midnight,now,midnight,now);
}
export function surveyState(db: DatabaseSync, visitor: string, session: string, user: string | null, now = Date.now()) {
  const rows = rowsFor(db, visitor, user);
  const finished = !!db.prepare("SELECT 1 FROM research_events WHERE visitor=? AND type='finish' LIMIT 1").get(visitor);
  const completed = rows.some(r => r.version === VERSION && r.submitted !== null);
  const available = finished && !completed;
  const last = db.prepare("SELECT mode FROM research_events WHERE visitor=? AND type='finish' ORDER BY occurred DESC LIMIT 1").get(visitor) as { mode: string } | undefined;
  const sourceSeen=available&&sourceSeenToday(db,visitor,now);
  return { ...(sourceSeen?{suppressReason:'seen_today_source'}:{}), mode: last?.mode ?? null, completed, available, eligible: available && !sourceSeen && rows.reduce((n, r) => n + r.seen_count, 0) < 2 && !rows.some(r => r.last_day === vietnamDay(now) || r.last_session === session),
    version: VERSION, profile: { age: rows.find(r => r.age)?.age ?? null, motive: rows.find(r => r.motive)?.motive ?? null } };
}
export function surveyAction(db: DatabaseSync, b: any, user: string | null, now = Date.now()) {
  if (!hex(b.visitor) || !hex(b.session)) throw new Error('Khảo sát không hợp lệ.');
  if (b.action === 'eligibility') return surveyState(db, b.visitor, b.session, user, now);
  if (b.manual === true && b.responseId != null) return manualAction(db, b, user, now);
  // Client cũ chỉ hỏi tuổi/lý do vẫn gửi được, nhưng không đánh dấu đã trả lời A2.
  const version = b.version === VERSION ? VERSION : b.version == null || b.version === 'A1' ? 'A1' : null;
  if (!version) throw new Error('Phiên bản khảo sát không hợp lệ.');
  const rows = rowsFor(db, b.visitor, user);
  const row = rows.find(r => r.visitor === b.visitor && r.version === version);
  const completed = rows.some(r => r.version === version && r.submitted !== null);
  if (completed) return { ok: true, visible: false, completed: true };
  if (b.mode != null && !modes.includes(b.mode)) throw new Error('Chế độ khảo sát không hợp lệ.');
  const lastFinish = db.prepare("SELECT mode,device FROM research_events WHERE visitor=? AND type='finish' ORDER BY occurred DESC LIMIT 1").get(b.visitor) as { mode: string; device: string } | undefined;
  if (!lastFinish) throw new Error('Hãy chơi xong một ván trước nhé.');
  if (b.action === 'seen') {
    if (row?.last_session === b.session) return { ok: true, visible: row.dismissed_session !== b.session };
    const seen = rows.reduce((n, r) => n + r.seen_count, 0);
    if (sourceSeenToday(db,b.visitor,now) || seen >= 2 || rows.some(r => r.last_day === vietnamDay(now) || r.last_session === b.session)) return { ok: true, visible: false };
    db.prepare(`INSERT INTO research_surveys(visitor,version,user_id,seen_count,last_day,last_session,mode,device) VALUES(?,?,?,1,?,?,?,?)
      ON CONFLICT(visitor,version) DO UPDATE SET seen_count=seen_count+1,last_day=excluded.last_day,last_session=excluded.last_session,user_id=COALESCE(excluded.user_id,user_id),mode=excluded.mode,device=excluded.device,dismissed_session=NULL`)
      .run(b.visitor, version, user, vietnamDay(now), b.session, b.mode ?? lastFinish.mode, lastFinish.device);
  } else if (b.action === 'open') {
    if (version !== VERSION || (b.manual !== true && (!row || row.last_session !== b.session || row.dismissed_session === b.session))) throw new Error('Hãy mở lại khảo sát.');
    // Mở chủ động không tiêu thêm lượt mời và vẫn mở được sau khi đã bỏ qua.
    db.prepare(`INSERT INTO research_surveys(visitor,version,user_id,last_day,last_session,mode,device,opened) VALUES(?,?,?,?,?,?,?,?)
      ON CONFLICT(visitor,version) DO UPDATE SET user_id=COALESCE(excluded.user_id,user_id),last_day=excluded.last_day,last_session=excluded.last_session,mode=excluded.mode,device=excluded.device,opened=COALESCE(opened,excluded.opened),dismissed_session=NULL`)
      .run(b.visitor, version, user, vietnamDay(now), b.session, b.mode ?? lastFinish.mode, lastFinish.device, now);
  } else if (b.action === 'skip' || b.action === 'submit') {
    if (!row || row.last_session !== b.session) throw new Error('Hãy mở lại khảo sát.');
    if (b.action === 'skip') db.prepare('UPDATE research_surveys SET dismissed_session=? WHERE visitor=? AND version=?').run(b.session, b.visitor, version);
    else {
      const age = b.age == null || b.age === '' ? null : b.age;
      const motive = b.motive == null || b.motive === '' ? null : b.motive;
      if ((age !== null && !AGES.some(([id]) => id === age)) || (motive !== null && !MOTIVES.some(([id]) => id === motive))) throw new Error('Tuổi hoặc lý do chưa hợp lệ.');
      if (version === 'A1') {
        if (!age || !motive) throw new Error('Chọn tuổi và lý do thử game.');
        db.prepare('UPDATE research_surveys SET submitted=?,age=?,motive=?,user_id=COALESCE(?,user_id),submitted_session=? WHERE visitor=? AND version=?').run(now, age, motive, user, b.session, b.visitor, version);
      } else {
        if (row.opened == null) throw new Error('Hãy mở lại khảo sát.');
        const { values, note } = feedbackValues(b, age, motive);
        db.prepare('UPDATE research_surveys SET submitted=?,age=?,motive=?,fun=?,difficulty=?,input=?,replay=?,note=?,user_id=COALESCE(?,user_id),submitted_session=? WHERE visitor=? AND version=?')
          .run(now, age, motive, ...values, note || null, user, b.session, b.visitor, version);
      }
    }
  } else throw new Error('Khảo sát không hợp lệ.');
  db.prepare('INSERT OR IGNORE INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(`${b.visitor}:${version}:${b.session}:${b.action}`, b.visitor, user, b.session, null, 'survey_' + b.action, b.mode ?? lastFinish.mode, now, now, TRACKING_VERSION, '{}', lastFinish.device, JSON.stringify({ surveyVersion: version, manual: b.manual === true, ...(b.manual!==true&&b.surveyPlacement==='footer_row'?{surveyPlacement:'footer_row'}:{}) }));
  return { ok: true, visible: b.action !== 'skip' && b.action !== 'submit' };
}
/** Mỗi câu có mẫu số riêng; bỏ trống không phải là đánh giá thấp. */
export function surveyFeedbackReport(db: DatabaseSync, people: any[], since: number, until: number) {
  const visitors = new Set(people.map(p => p.visitor));
  const rows = (db.prepare('SELECT * FROM research_surveys WHERE version=? AND submitted BETWEEN ? AND ? ORDER BY submitted DESC').all(VERSION, since, until) as any[]).filter(r => visitors.has(r.visitor));
  // Only these three event types enter the counters below. Check cheap metadata
  // first so survey totals do not decode every gameplay payload in full history.
  const events = people.flatMap(p => p.events).filter(e => ['survey_seen','survey_open','survey_skip','survey_submit'].includes(e.type) && e.occurred >= since && e.occurred <= until && e.data.surveyVersion === VERSION);
  const count = (type: string) => new Set(events.filter(e => e.type === type).map(e => e.visitor)).size;
  const additional = (db.prepare('SELECT * FROM research_survey_manual WHERE first_response=0 AND submitted BETWEEN ? AND ? ORDER BY submitted DESC').all(since, until) as any[]).filter(r => visitors.has(r.visitor));
  const promptBudgetEras=['legacy','footer_row'].map(era=>{
    const sample=events.filter(e=>!e.data.manual&&(e.data.surveyPlacement==='footer_row'?'footer_row':'legacy')===era);
    const devices=(action:string)=>new Set(sample.filter(e=>e.type===action).map(e=>e.visitor)).size;
    return {era,seen:devices('survey_seen'),opened:devices('survey_open'),skipped:devices('survey_skip'),submitted:devices('survey_submit')};
  });
  return { promptBudgetEras,version: VERSION, seen: count('survey_seen'), opened: count('survey_open'), skipped: count('survey_skip'), submitted: rows.length,
    additionalResponses: additional.slice(0, 200).map(r => ({ visitor: r.visitor, mode: r.mode, device: r.device, submitted: r.submitted, fun: r.fun, difficulty: r.difficulty, input: r.input, replay: r.replay, note: r.note })),
    byMode: modes.map(mode => {
      const selected = rows.filter(r => r.mode === mode);
      return { mode, responses: selected.length, playedAfter: selected.filter(r => people.find(p => p.visitor === r.visitor)?.plays.some((p: any) => p.start > r.submitted)).length,
        dimensions: SURVEY_DIMENSIONS.map(d => ({ key: d.key, name: d.name, answered: selected.filter(r => r[d.key] != null).length, counts: d.choices.map((label, i) => ({ label, count: selected.filter(r => r[d.key] === i + 1).length })) })) };
    }), responses: rows.slice(0, 200).map(r => ({ visitor: r.visitor, mode: r.mode, device: r.device, submitted: r.submitted,
      fun: r.fun, difficulty: r.difficulty, input: r.input, replay: r.replay, note: r.note })) };
}
