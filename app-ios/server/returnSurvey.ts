import {PROMPT_BUDGET_RELEASE} from '../src/engine/engagement';
import type { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomInt } from 'node:crypto';
import { RETURN_REASONS, RETURN_SURVEY_VERSION } from '../src/engine/returnSurvey';
import { vietnamDay } from '../src/engine/research';
const hex = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v);
const surveyColumns=`id TEXT PRIMARY KEY,version TEXT NOT NULL,visitor TEXT NOT NULL,user_id TEXT,session TEXT NOT NULL,activation_session TEXT,
      play TEXT NOT NULL,mode TEXT NOT NULL,return_day TEXT NOT NULL,prior_play TEXT,prior_at INTEGER NOT NULL,
      source TEXT NOT NULL,opened INTEGER NOT NULL,seen INTEGER,skipped INTEGER,submitted INTEGER,reason TEXT,note TEXT,choice_order TEXT NOT NULL`;
export function initReturnSurvey(db: DatabaseSync) {
  db.exec(`CREATE INDEX IF NOT EXISTS research_user_time ON research_events(user_id,occurred);
    CREATE TABLE IF NOT EXISTS research_return_surveys(${surveyColumns});`);
  const table=db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='research_return_surveys'").get() as {sql:string};
  // Bỏ giới hạn một lời mời mỗi ngày, giữ nguyên toàn bộ lịch sử/câu trả lời đã thu.
  if(/UNIQUE\s*\(\s*visitor\s*,\s*return_day\s*\)/i.test(table.sql)){
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE research_return_surveys_migrating(${surveyColumns});
      INSERT INTO research_return_surveys_migrating SELECT * FROM research_return_surveys;
      DROP TABLE research_return_surveys;
      ALTER TABLE research_return_surveys_migrating RENAME TO research_return_surveys;
      COMMIT;`);
  }
  db.exec(`CREATE INDEX IF NOT EXISTS return_survey_visitor ON research_return_surveys(visitor,opened);
    CREATE INDEX IF NOT EXISTS return_survey_user ON research_return_surveys(user_id,opened);`);
}
/** Việc mời và gửi đều được server xác minh bằng ván đã xong, không tin cờ quay lại từ client. */
export function returnSurveyAction(db: DatabaseSync, b: any, user: string | null, now = Date.now()) {
  if (!hex(b.visitor) || !hex(b.session) || b.version !== RETURN_SURVEY_VERSION) throw new Error('Khảo sát quay lại không hợp lệ.');
  if (['seen','skip','submit'].includes(b.action)) {
    if (!hex(b.id)) throw new Error('Mã khảo sát không hợp lệ.');
    const row = db.prepare('SELECT * FROM research_return_surveys WHERE id=? AND visitor=? AND session=?').get(b.id,b.visitor,b.session) as any;
    if (!row) throw new Error('Hãy mở lại khảo sát.');
    if (row.submitted != null || row.skipped != null) return {ok:true,eligible:false};
    if (b.action === 'seen') db.prepare('UPDATE research_return_surveys SET seen=COALESCE(seen,?) WHERE id=?').run(now,row.id);
    if (b.action === 'skip') db.prepare('UPDATE research_return_surveys SET skipped=? WHERE id=?').run(now,row.id);
    if (b.action === 'submit') {
      if (!RETURN_REASONS.some(([id])=>id===b.reason) || b.note != null && typeof b.note !== 'string') throw new Error('Chọn lý do phù hợp hoặc bỏ qua nhé.');
      if (row.seen == null) throw new Error('Hãy mở lại khảo sát.');
      db.prepare('UPDATE research_return_surveys SET submitted=?,reason=?,note=? WHERE id=?').run(now,b.reason,typeof b.note==='string'?b.note.trim().slice(0,500):null,row.id);
    }
    return {ok:true,eligible:false};
  }
  if (b.action !== 'open' || !hex(b.play)) throw new Error('Khảo sát quay lại không hợp lệ.');
  const finish = db.prepare("SELECT * FROM research_events WHERE visitor=? AND session=? AND play=? AND type='finish' AND occurred<=?").get(b.visitor,b.session,b.play,now) as any;
  if (!finish || now-finish.occurred>10*60000) return {eligible:false};
  const data = JSON.parse(finish.data);
  const channel = db.prepare(`SELECT json_extract(data,'$.action') AS action FROM research_events
    WHERE visitor=? AND session=? AND occurred<=? AND
    ((type='homescreen_flow' AND json_extract(data,'$.action')='standalone_first_open') OR
     (type='escape_flow' AND json_extract(data,'$.action')='handoff_redeemed') OR
     (type='homescreen_flow' AND json_extract(data,'$.action')='sheet_shown') OR
     (type='escape_flow' AND json_extract(data,'$.action')='prompt_shown' AND json_extract(data,'$.promptAutomatic')=1)) LIMIT 1`).get(b.visitor,b.session,now);
  const exactRedemption = db.prepare('PRAGMA table_info(escape_redemptions)').all().some(c=>c.name==='destination_session') &&
    db.prepare('SELECT 1 FROM escape_redemptions WHERE destination_visitor=? AND destination_session=? AND redeemed<=? LIMIT 1').get(b.visitor,b.session,finish.occurred);
  if(exactRedemption||channel?.action==='handoff_redeemed')return {eligible:false,suppressReason:'escape_arrival'};
  if(channel?.action==='standalone_first_open')return {eligible:false,suppressReason:'standalone_first'};
  if(channel)return {eligible:false,suppressReason:'budget'};
  const input = db.prepare("SELECT 1 FROM research_events WHERE visitor=? AND play=? AND type='first_input' AND occurred<=?").get(b.visitor,b.play,finish.occurred);
  if (!input && !(data.correct>0)) return {eligible:false};
  const today=vietnamDay(finish.occurred),midnight=Date.parse(today+'T00:00:00+07:00');
  const prior=db.prepare(`SELECT play,occurred FROM research_events WHERE (visitor=? OR (user_id=? AND user_id IS NOT NULL))
    AND occurred<? AND (type='first_input' OR (type='finish' AND json_extract(data,'$.correct')>0)) ORDER BY occurred DESC,event DESC LIMIT 1`).get(b.visitor,user,midnight) as any;
  if(!prior) return {eligible:false};
  // Chưa trả lời thì hỏi ở lần vào tiếp theo; trong cùng lần vào chỉ mời một lần.
  const history=db.prepare('SELECT * FROM research_return_surveys WHERE visitor=? OR (user_id=? AND user_id IS NOT NULL) ORDER BY opened DESC').all(b.visitor,user) as any[];
  if(history.some(r=>r.submitted!=null||r.play===b.play||r.session===b.session&&(!r.activation_session||!data.activationSession||r.activation_session===data.activationSession)))return {eligible:false};
  const id=randomBytes(16).toString('hex'), choices: string[]=RETURN_REASONS.map(([id])=>id);
  for(let i=choices.length-1;i>0;i--){const k=randomInt(i+1);[choices[i],choices[k]]=[choices[k],choices[i]];}
  // Không lưu query URL hay dữ liệu tài khoản trong nguồn truy cập.
  const source=JSON.parse(finish.source);
  db.prepare(`INSERT INTO research_return_surveys(id,version,visitor,user_id,session,activation_session,play,mode,return_day,prior_play,prior_at,source,opened,choice_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id,RETURN_SURVEY_VERSION,b.visitor,user,b.session,data.activationSession??null,b.play,finish.mode,today,prior.play,prior.occurred,JSON.stringify(source),now,JSON.stringify(choices));
  return {eligible:true,id,choices};
}
/** Chỉ đọc trong cohort/bộ lọc kiểm thử hiện hành; mẫu số mời khác mẫu số trả lời. */
export function returnSurveyReport(db: DatabaseSync, people: any[], since: number, until: number) {
  const visitors=new Set(people.map(p=>p.visitor));
  const rows=(db.prepare('SELECT * FROM research_return_surveys WHERE opened BETWEEN ? AND ? ORDER BY opened DESC').all(since,until) as any[]).filter(r=>visitors.has(r.visitor));
  const seen=rows.filter(r=>r.seen!=null&&r.seen<=until),answers=seen.filter(r=>r.submitted!=null&&r.submitted<=until);
  const byVisitor=new Map(people.map(p=>[p.visitor,p]));
  const eras=new Map([['legacy',{era:'legacy',claimed:0,seen:0,skipped:0,submitted:0}],['prompt_budget',{era:'prompt_budget',claimed:0,seen:0,skipped:0,submitted:0}]]);
  const finish=db.prepare("SELECT json_extract(data,'$.app') AS app FROM research_events WHERE visitor=? AND play=? AND type='finish' LIMIT 1");
  for(const row of rows){
    const app=String(finish.get(row.visitor,row.play)?.app??'');
    const era=eras.get(app>=PROMPT_BUDGET_RELEASE?'prompt_budget':'legacy')!;
    era.claimed++;
    if(row.seen!=null&&row.seen<=until){
      era.seen++;
      if(row.skipped!=null&&row.skipped<=until)era.skipped++;
      if(row.submitted!=null&&row.submitted<=until)era.submitted++;
    }
  }
  return {promptBudgetEras:[...eras.values()],version:RETURN_SURVEY_VERSION,claimed:rows.length,seen:seen.length,skipped:seen.filter(r=>r.skipped!=null&&r.skipped<=until).length,submitted:answers.length,
    reasons:RETURN_REASONS.map(([id,label])=>({id,label,n:answers.filter(r=>r.reason===id).length})),
    responses:rows.slice(0,200).map(r=>{const p=byVisitor.get(r.visitor),events=p?.events??[];
      const before=events.filter((e:any)=>e.occurred<r.opened),after=events.filter((e:any)=>e.occurred>r.opened);
      const firstReturn=before.find((e:any)=>e.type==='first_input'&&vietnamDay(e.occurred)===r.return_day);
      const a=db.prepare('SELECT motive FROM research_surveys WHERE submitted IS NOT NULL AND submitted<=? AND motive IS NOT NULL AND (visitor=? OR (user_id=? AND user_id IS NOT NULL)) ORDER BY submitted DESC LIMIT 1').get(r.opened,r.visitor,r.user_id) as any;
      const previous=before.filter((e:any)=>e.type==='result_view'&&e.play===r.prior_play).at(-1);
      return {...r,seen:r.seen<=until?r.seen:null,skipped:r.skipped<=until?r.skipped:null,submitted:r.submitted<=until?r.submitted:null,
        reason:r.submitted!=null&&r.submitted<=until?r.reason:null,note:r.submitted!=null&&r.submitted<=until?r.note:null,
        motive:a?.motive??null,firstReturnMode:firstReturn?.mode??null,previousResult:previous?{recordStatus:previous.data.recordStatus??null,recordBefore:previous.data.recordBefore??null,resultValue:previous.data.resultValue??null,rules:previous.data.rules??null,scope:'all_rules_personal_best'}:null,
        startsAfter:after.filter((e:any)=>e.type==='start').length};})};
}
