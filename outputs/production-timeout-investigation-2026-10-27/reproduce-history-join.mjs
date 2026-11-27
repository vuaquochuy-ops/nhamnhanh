import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';

// Synthetic only. Includes the index installed by accounts -> initPracticeHistory.
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT NOT NULL,user_id TEXT,session TEXT NOT NULL,play TEXT,type TEXT NOT NULL,mode TEXT,occurred INTEGER NOT NULL,received INTEGER NOT NULL,version TEXT NOT NULL,source TEXT NOT NULL,device TEXT,data TEXT NOT NULL);
CREATE INDEX research_visitor ON research_events(visitor,occurred);
CREATE INDEX research_play ON research_events(visitor,play,type);
CREATE INDEX practice_research_owner ON research_events(user_id,occurred);
CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT NOT NULL);
CREATE INDEX versus_study_event_owner ON versus_study_event_owners(owner);`);
const now = 1793099000000, unrelated = 120000, own = 500;
const insert = db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
const mapped = db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)');
db.exec('BEGIN');
for (let i = 0; i < unrelated + own; i++) {
  const id = `synthetic-${i}`, owned = i >= unrelated;
  insert.run(id, owned ? 'own-visitor' : 'other-visitor', null, 'session', id, 'questions', i % 2 ? 'sprint' : 'blitz', now - i, now, 'synthetic', 'test', 'test', '{}');
  if (owned) mapped.run(id, 'g:synthetic-owner');
}
db.exec('COMMIT');
const original = `SELECT e.event,e.visitor,e.play,e.mode,e.occurred,e.data FROM (SELECT event FROM versus_study_event_owners WHERE owner=? ORDER BY rowid DESC LIMIT 500) o JOIN research_events e ON e.event=o.event WHERE e.user_id IS NULL AND e.mode IN ('sprint','blitz') AND e.occurred BETWEEN ? AND ? AND length(e.data)<=65536 ORDER BY e.occurred DESC,e.event DESC LIMIT 500`;
const boundedJoin = original.replace('o JOIN research_events e', 'o CROSS JOIN research_events e');
const measure = (sql, owner) => {
  const args = [owner, now - 30 * 86400000, now];
  const plan = db.prepare('EXPLAIN QUERY PLAN ' + sql).all(...args).map(r => r.detail);
  const start = performance.now();
  const rows = db.prepare(sql).all(...args);
  return { ms: +(performance.now() - start).toFixed(3), count: rows.length, hash: createHash('sha256').update(JSON.stringify(rows)).digest('hex'), plan };
};
const result = { environment: { node: process.version, sqlite: db.prepare('select sqlite_version() v').get().v, database: 'synthetic in-memory; no production writes or player records' }, unrelated, own };
result.existingGuest = { original: measure(original, 'g:synthetic-owner'), boundedJoin: measure(boundedJoin, 'g:synthetic-owner') };
result.newGuest = { original: measure(original, 'g:new-synthetic-owner'), boundedJoin: measure(boundedJoin, 'g:new-synthetic-owner') };
result.sameRows = ['existingGuest', 'newGuest'].every(k => result[k].original.hash === result[k].boundedJoin.hash);
result.existingGuestSpeedup = +(result.existingGuest.original.ms / result.existingGuest.boundedJoin.ms).toFixed(1);
console.log(JSON.stringify(result, null, 2));
db.close();
if (!result.sameRows) process.exitCode = 1;
