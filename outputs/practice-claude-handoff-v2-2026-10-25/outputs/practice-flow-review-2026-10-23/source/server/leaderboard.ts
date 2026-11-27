import type { DatabaseSync } from 'node:sqlite';
import { RULESET, type ModeId } from '../src/engine/modes';

/** Kỷ lục cá nhân gộp mọi phiên bản; lịch sử vẫn giữ nguyên từng ván. */
export function accountRecords(db: DatabaseSync, user: string, kind: 'current' | 'practice' | 'archive' = 'current', towerRules?:string) {
  if (kind === 'archive') {
    const current = Object.entries(RULESET).map(([mode, rules]) => `(mode='${mode}' AND rules='${rules}')`).join(' OR ');
    return db.prepare(`SELECT mode, rules, ranked, CASE WHEN mode='sprint' THEN MIN(value) ELSE MAX(value) END AS value,
      COUNT(*) AS plays FROM runs WHERE user_id=? AND NOT (${current}) GROUP BY mode,rules,ranked`).all(user);
  }
  return db.prepare(`SELECT mode, 'all' AS rules, ranked, CASE WHEN mode='sprint' THEN MIN(value) ELSE MAX(value) END AS value,
    COUNT(*) AS plays FROM runs WHERE user_id=? AND ranked=? AND COALESCE(sprint_tier,1)=1 AND (mode!='zen' OR ? IS NULL OR rules=?) GROUP BY mode`).all(user, kind === 'practice' ? 0 : 1,towerRules??null,towerRules??null);
}

export function modeLeaderboard(db: DatabaseSync, mode: ModeId, viewer: string | null, requestedRules?: string | null) {
  const versions = db.prepare('SELECT rules FROM runs WHERE mode=? AND ranked=1 GROUP BY rules ORDER BY MAX(created) DESC').all(mode) as { rules: string }[];
  const currentIndex = versions.findIndex(v => v.rules === RULESET[mode]);
  if (currentIndex >= 0) versions.splice(currentIndex, 1);
  versions.unshift({ rules: RULESET[mode] });
  const rules = requestedRules ?? 'all';
  if (rules !== 'all' && !versions.some(v => v.rules === rules)) throw new Error('Không tìm thấy bảng của luật này.');
  const lower = mode === 'sprint', agg = lower ? 'MIN' : 'MAX', direction = lower ? 'ASC' : 'DESC', better = lower ? '<' : '>';
  const best = `SELECT user_id, ${agg}(value) AS value, COUNT(*) AS plays FROM runs WHERE mode=? AND (?='all' OR rules=?) AND ranked=1 GROUP BY user_id`;
  const params = [mode, rules, rules];
  const rows = db.prepare(`WITH best AS (${best}) SELECT u.id,u.name,u.username,b.value,b.plays,
    RANK() OVER (ORDER BY b.value ${direction}) AS rank
    FROM best b JOIN users u ON u.id=b.user_id ORDER BY b.value ${direction},u.username ASC LIMIT 50`).all(...params);
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM (${best})`).get(...params) as { n: number }).n;
  const mine = viewer ? db.prepare(`SELECT * FROM (${best}) WHERE user_id=?`).get(...params, viewer) as { value: number; plays: number } | undefined : undefined;
  let me = null;
  if (mine) {
    const higher = (db.prepare(`SELECT COUNT(*) AS n FROM (${best}) WHERE value ${better} ?`).get(...params, mine.value) as { n: number }).n;
    const next = db.prepare(`SELECT u.id,u.name,u.username,b.value FROM (${best}) b JOIN users u ON u.id=b.user_id
      WHERE b.value ${better} ? ORDER BY b.value ${lower ? 'DESC' : 'ASC'},u.username ASC LIMIT 1`).get(...params, mine.value);
    me = { value: mine.value, plays: mine.plays, rank: higher + 1, next: next ?? null };
  }
  return { rows, total, me, rules, versions: versions.map(v => ({ rules: v.rules, current: v.rules === RULESET[mode] })) };
}
