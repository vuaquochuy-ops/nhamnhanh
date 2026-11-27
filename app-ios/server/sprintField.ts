import type { DatabaseSync } from 'node:sqlite';
import { FIELD_EXACT_LIMIT, FIELD_STEPS, type SprintField } from '../src/engine/sprintField';

/**
 * Phân phối kỷ lục Nước Rút theo bậc/version để màn kết quả tự tính vị trí ngay trên máy.
 * Ticket chỉ đính kèm bản đã tính sẵn: request bắt đầu ván không bao giờ phải chờ truy vấn này.
 */
const REFRESH_MS = 10 * 60_000;
interface Entry { at: number; bests: { owner: string; best: number }[] }
const cache = new Map<string, Entry>();
const pending = new Set<string>();

export function initSprintField(db: DatabaseSync) {
  // Chỉ mục phủ để GROUP BY owner chỉ đọc chỉ mục, không quét bảng.
  db.exec("CREATE INDEX IF NOT EXISTS sprint_mastery_field ON sprint_mastery_attempts(version,tier,status,owner,duration)");
}

function compute(db: DatabaseSync, version: string, tier: number): Entry {
  const rows = db.prepare("SELECT owner, MIN(duration) AS best FROM sprint_mastery_attempts WHERE version=? AND tier=? AND status='finished' AND duration>0 AND NOT EXISTS (SELECT 1 FROM research_flags f WHERE f.is_test=1 AND 'u:'||f.identity=sprint_mastery_attempts.owner) GROUP BY owner")
    .all(version, tier) as { owner: string; best: number }[];
  return { at: Date.now(), bests: rows.sort((a, b) => a.best - b.best) };
}

/** Làm mới ngoài request; lỗi chỉ làm bản cũ sống lâu hơn. */
function schedule(db: DatabaseSync, version: string, tier: number) {
  const key = `${version}:${tier}`;
  if (pending.has(key)) return;
  pending.add(key);
  setImmediate(() => {
    try { cache.set(key, compute(db, version, tier)); } catch { /* giữ bản cũ */ }
    finally { pending.delete(key); }
  });
}

/** Bản phân phối cho ticket. Chưa có bản nào thì trả undefined và tính nền cho lần sau. */
export function sprintField(db: DatabaseSync, version: string, tier: number, owner: string, now = Date.now()): SprintField | undefined {
  const entry = cache.get(`${version}:${tier}`);
  if (!entry || now - entry.at > REFRESH_MS) schedule(db, version, tier);
  if (!entry) return undefined;
  // Không so người chơi với kỷ lục cũ của chính họ.
  const others = entry.bests.filter(r => r.owner !== owner).map(r => r.best);
  const total = others.length;
  if (total <= FIELD_EXACT_LIMIT) return { version, tier, total, at: entry.at, exact: others };
  const q: number[] = [];
  for (let i = 0; i <= FIELD_STEPS; i++) q.push(others[Math.min(total - 1, Math.round(i * (total - 1) / FIELD_STEPS))]);
  return { version, tier, total, at: entry.at, q };
}

/** Dùng cho test và lúc khởi động: tính đồng bộ ngay. */
export function warmSprintField(db: DatabaseSync, version: string, tiers = [1, 2, 3, 4, 5]) {
  for (const tier of tiers) cache.set(`${version}:${tier}`, compute(db, version, tier));
}
export function clearSprintField() { cache.clear(); pending.clear(); }

/** Score PBs include accounts and unclaimed guests, one best per owner, current ranked rules only. */
export function initScoreField(db: DatabaseSync) {
  db.exec(`CREATE INDEX IF NOT EXISTS solo_result_field ON runs(mode,rules,ranked,user_id,score);
    CREATE INDEX IF NOT EXISTS guest_result_field ON guest_tickets(mode,rules,ranked,claimed_user,owner) WHERE result IS NOT NULL;`);
}
function computeScore(db: DatabaseSync, mode: 'blitz' | 'zen', rules: string): Entry {
  const rows = db.prepare(`SELECT owner, MAX(best) AS best FROM (
    SELECT 'u:'||user_id AS owner, MAX(score) AS best FROM runs
      WHERE mode=? AND rules=? AND ranked=1 AND NOT EXISTS (SELECT 1 FROM research_flags f WHERE f.is_test=1 AND f.identity=runs.user_id)
      GROUP BY user_id
    UNION ALL
    SELECT 'g:'||owner AS owner, MAX(json_extract(result,'$.score')) AS best FROM guest_tickets
      WHERE mode=? AND rules=? AND ranked=1 AND claimed_user IS NULL AND result IS NOT NULL AND json_valid(result)
      AND json_type(result,'$.score') IN ('integer','real') AND json_extract(result,'$.score')>=0
      AND NOT EXISTS (SELECT 1 FROM research_flags f WHERE f.is_test=1 AND f.identity=guest_tickets.owner)
      GROUP BY owner
    ) GROUP BY owner`).all(mode, rules, mode, rules) as { owner: string; best: number }[];
  return { at: Date.now(), bests: rows.sort((a,b) => a.best - b.best) };
}
export function scoreField(db: DatabaseSync, mode: 'blitz' | 'zen', rules: string, owner: string, now = Date.now(), aliases: string[] = []): SprintField | undefined {
  const key = `${mode}:${rules}`, entry = cache.get(key);
  if ((!entry || now-entry.at > REFRESH_MS) && !pending.has(key)) {
    pending.add(key);
    setImmediate(() => { try { cache.set(key, computeScore(db,mode,rules)); } catch { /* use cached/bundled field */ } finally { pending.delete(key); } });
  }
  if (!entry) return undefined;
  const others = entry.bests.filter(r => r.owner !== owner && !aliases.includes(r.owner)).map(r => r.best), total = others.length;
  const base = { mode, version: rules, tier: 0, total, at: entry.at };
  if (total <= FIELD_EXACT_LIMIT) return { ...base, exact: others };
  const q = Array.from({ length: FIELD_STEPS+1 }, (_,i) => others[Math.min(total-1,Math.round(i*(total-1)/FIELD_STEPS))]);
  return { ...base, q };
}
export function warmScoreField(db: DatabaseSync, mode: 'blitz' | 'zen', rules: string) { cache.set(`${mode}:${rules}`,computeScore(db,mode,rules)); }
